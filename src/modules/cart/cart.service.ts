import { Injectable } from '@nestjs/common';
import { CartRepository } from './cart.repository.js';
import { CreateCartIemDto } from './dto/create-cart-item.dto.js';
import {
  CartItemResponseApi,
  CartResponseApi,
} from './dto/cart-item-response.dto.js';
import { UpdateCartItemQuantityDto } from './dto/update-cartItem-quantity.dto.js';

@Injectable()
export class CartService {
  constructor(private readonly cartRepositry: CartRepository) {}

  async addToCart(
    createCartItemDto: CreateCartIemDto,
    userId: string,
  ): Promise<CartItemResponseApi> {
    return await this.cartRepositry.addToCart(createCartItemDto, userId);
  }

  async findBy(
    cartItemId: string,
    userId?: string,
    sessionId?: string,
  ): Promise<CartResponseApi> {
    return await this.cartRepositry.findBy(cartItemId, userId, sessionId);
  }

  async updateQuantity(
    cartItemId: string,
    updateCartItemQuantityDto: UpdateCartItemQuantityDto,
    userId?: string,
  ):Promise<{ message: string }> {
    return await this.cartRepositry.updateQuantity(
      cartItemId,
      updateCartItemQuantityDto,
      userId,
    );
  }

  async remove(
    cartItemId: string,
    userId?: string,
    sessionId?: string,
  ): Promise<{ message: string }> {
    return await this.cartRepositry.remove(cartItemId, userId, sessionId);
  }
}
