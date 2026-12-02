import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CartService } from './cart.service.js';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { CreateCartIemDto } from './dto/create-cart-item.dto.js';
import { GetUser } from '../../common/decorators/get-user-decorator.js';
import {
  CartItemResponseApi,
  CartResponseApi,
} from './dto/cart-item-response.dto.js';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard.js';
import { UpdateCartItemQuantityDto } from './dto/update-cartItem-quantity.dto.js';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post('cartItem')
  @ApiBearerAuth('JWT-auth')

  @ApiOperation({
    summary: 'Add Product into CartItem',
  })
  @ApiBody({
    type: CreateCartIemDto,
  })
  @ApiOkResponse({
    type: CartItemResponseApi,
  })
  @ApiBadRequestResponse({
    description: 'Product already exist',
  })
  @ApiNotFoundResponse({
    description: 'Product Not Found',
  })
  @UseGuards(OptionalJwtAuthGuard)
  async addToCart(
    @Body() createCartItemDto: CreateCartIemDto,
    @GetUser('id') userId: string,
  ) {
    console.log(userId)
    return await this.cartService.addToCart(createCartItemDto, userId);
  }

  @Get(':id')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Get Cart by id',
  })
  @ApiOkResponse({
    type: CartResponseApi,
  })
  @ApiNotFoundResponse({
    description: 'Cart Not Found',
  })
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiQuery({
    name: 'sessionId',
    type: String,
    required: true,
  })
  @UseGuards(OptionalJwtAuthGuard)
  async getCart(
    @Param('id') cartId: string,
    @Query('sessionId') sessionId: string,
    @GetUser('id') userId: string,
  ) {
    return await this.cartService.findBy(cartId, userId, sessionId);
  }

  @Patch('cartItem/:id')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Update Quantity of CartItem',
  })
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiBody({
    type: UpdateCartItemQuantityDto,
  })
  @ApiOkResponse({
    example: { message: 'The CartItem quantity updated with successfully' },
    description: 'The CartItem quantity updated with successfully',
  })
  @ApiBadRequestResponse({
    description: 'Quantity exceeds available stock',
  })
  @ApiBadRequestResponse({
    description: 'The User is not owner of cart',
  })
  @ApiNotFoundResponse({
    description: 'CartItem Not Found',
  })
  @UseGuards(OptionalJwtAuthGuard)
  async updateCartItemQuantity(
    @Body() updateCartItemQuantityDto: UpdateCartItemQuantityDto,
    @Param('id') cartItemId: string,
    @GetUser('id') userId: string,
  ):Promise<{ message: string }> {
    return await this.cartService.updateQuantity(
      cartItemId,
      updateCartItemQuantityDto, 
      userId,
    );
  }

  @Delete('cartItem/:id')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Delete  CartItem',
  })
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiQuery({
    name: 'sessionId',
    type: String,
    required: false,
  })
  @ApiBadRequestResponse({
    description: 'The User is not owner of cart',
  })
  @ApiNotFoundResponse({
    description: 'CartItem Not Found',
  })
  @UseGuards(OptionalJwtAuthGuard)
  async deleteCartItem(
    @Param('id') cartItemId: string,
    @Query('sessionId') sessionId: string,
    @GetUser('id') userId: string,
  ) {
    return await this.cartService.remove(cartItemId, userId, sessionId);
  }
}
