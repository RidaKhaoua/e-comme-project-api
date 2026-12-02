import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { randomUUID } from 'crypto';
import { CreateCartIemDto } from './dto/create-cart-item.dto.js';
import { Cart, CartItem, Prisma } from '@prisma/client';
import {
  CartItemResponseApi,
  CartResponseApi,
} from './dto/cart-item-response.dto.js';
import { UpdateCartItemQuantityDto } from './dto/update-cartItem-quantity.dto.js';

@Injectable()
export class CartRepository {
  constructor(private readonly prisma: PrismaService) {}

  async addToCart(
    createCartItemDto: CreateCartIemDto,
    userId: string,
  ): Promise<CartItemResponseApi> {
    const cart = await this.findOrCreateCart(
      userId,
      createCartItemDto.sessionId,
    );

    const product = await this.prisma.product.findUnique({
      where: { id: createCartItemDto.productId },
    });

    if (!product) {
      throw new NotFoundException(
        `ProductId ${createCartItemDto.productId} not found`,
      );
    }

    if (product.stock < createCartItemDto.quantity) {
      throw new BadRequestException('The quantiy is greate than stock');
    }

    const productIsAlreadyExist = await this.prisma.cartItem.findFirst({
      where: { productId: createCartItemDto.productId, cartId: cart.id },
    });

    if (productIsAlreadyExist) {
      throw new BadRequestException(
        `The Product with ID ${createCartItemDto.productId} already exits`,
      );
    }

    const cartItem = await this.prisma.cartItem.create({
      data: {
        productId: createCartItemDto.productId,
        quantity: createCartItemDto.quantity,
        price: new Prisma.Decimal(createCartItemDto.price),
        cartId: cart.id,
      },
      include: {
        product: {
          select: {
            name: true,
          },
        },
      },
    });
    return {
      sucess: true,
      data: this.formatCartItem(cartItem, cart.sessionId),
      message: 'The CartItem add with successfully',
    };
  }

  async updateQuantity(
    cartItemId: string,
    updateCartItemQuantityDto: UpdateCartItemQuantityDto,
    userId?: string,
  ):Promise<{ message: string }> {
    const cartItem = await this.prisma.cartItem.findUnique({
      where: { id: cartItemId },
      include: {
        cart: {
          select: {
            userId: true,
            sessionId: true,
          },
        },
        product: {
          select: {
            stock: true,
          },
        },
      },
    });
    if (!cartItem) {
      throw new NotFoundException(
        `CartItem with ID ${cartItemId} not found`,
      );
    }
    const isOwner = userId
      ? cartItem.cart.userId === userId
      : cartItem.cart.sessionId === updateCartItemQuantityDto.sessionId;
    if (!isOwner) {
      throw new BadRequestException('The User is not owner of cart');
    }

    if (updateCartItemQuantityDto.quantity > cartItem.product.stock) {
      throw new BadRequestException('Quantity exceeds available stock');
    }

    await this.prisma.cartItem.update({
      where: {
        id: cartItemId,
      },
      data: {
        quantity: updateCartItemQuantityDto.quantity,
      },
    });
    return {
      message: 'The CartItem quantity updated with successfully',
    };
  }

  async remove(
    cartItemId: string,
    userId?: string,
    sessionId?: string,
  ): Promise<{ message: string }> {
    const cartItem = await this.prisma.cartItem.findFirst({
      where: {
        id: cartItemId,
      },
      include: {
        cart: true,
      },
    });

    if (!cartItem) {
      throw new NotFoundException('The Cart not found');
    }

    const isOwner = userId
      ? cartItem?.cart.userId === userId
      : cartItem?.cart.sessionId === sessionId;

    if (!isOwner) {
      throw new BadRequestException('The User is not owner of cart');
    }

    await this.prisma.cartItem.delete({
      where: { id: cartItemId },
    });

    return {
      message: 'The Product Remove with success',
    };
  }

  async findBy(
    cartItemId: string,
    userId?: string,
    sessionId?: string,
  ): Promise<CartResponseApi> {
    if (!userId && !sessionId) {
      throw new BadRequestException('The UserId or SessionId is required');
    }
    console.log(userId);
    const cart = await this.prisma.cart.findUnique({
      where: {
        id: cartItemId,
        ...(userId && { userId }),
        ...(sessionId && { sessionId }),
      },
      include: {
        cartItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!cart) {
      throw new NotFoundException('The Cart not found');
    }

    return {
      sucess: true,
      data: this.formatCart(cart),
      message: 'Data of cart retrieve successfully',
    };
  }

  async findOrCreateCart(userId?: string, sessionId?: string) {
    // Case 1: Guest or authenticated user with sessionId
    if (sessionId) {
      const cart = await this.prisma.cart.findFirst({
        where: {
          sessionId,
          checkedOut: false,
          isArchived: false,
        },
      });

      if (cart) {
        // Guest becomes authenticated user
        if (userId && !cart.userId) {
          return this.prisma.cart.update({
            where: { id: cart.id },
            data: {
              userId,
              sessionId: null,
            },
          });
        }

        // Verify ownership
        if (cart.userId && cart.userId !== userId) {
          throw new ForbiddenException('Cart does not belong to this user');
        }

        return cart;
      }
    }

    // Case 2: Authenticated user without a guest cart
    if (userId) {
      const userCart = await this.prisma.cart.findFirst({
        where: {
          userId,
          checkedOut: false,
          isArchived: false,
        },
      });

      if (userCart) return userCart;
    }

    // Case 3: First Guest request or first User cart
    return this.prisma.cart.create({
      data: {
        userId: userId ?? null,
        sessionId: userId ? null : randomUUID(),
      },
    });
  }

  private formatCartItem(
    cartItem: CartItem & { product: { name: string } },
    sessionId?: string | null,
  ) {
    return {
      id: cartItem.id,
      quantity: cartItem.quantity,
      productId: cartItem.productId,
      productName: cartItem.product.name,
      sessionId: sessionId ?? null,
      cartId: cartItem.cartId,
      price: Number(cartItem.price),
      createdAt: cartItem.createdAt,
      updatedAt: cartItem.updatedAt,
    };
  }

  private formatCart(
    cart: Cart & {
      user: {
        id: string;
        firstName: string | null;
        lastName: string | null;
      } | null;
      cartItems: ({ product: { id: string; name: string } } & CartItem)[];
    },
  ) {
    return {
      id: cart.id,
      cartItems: cart.cartItems.map((item) => ({
        id: item.id,
        userId: cart.userId,
        userName: cart.user
          ? cart.user?.firstName + ' ' + cart.user?.lastName
          : null,
        cartId: item.cartId,
        sessionId: cart.sessionId,
        productId: item.productId,
        productName: item.product.name,
        price: Number(item.price),
        quantity: item.quantity,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      })),
      createdAt: cart.createdAt,
      updatedAt: cart.updatedAt,
    };
  }
}
