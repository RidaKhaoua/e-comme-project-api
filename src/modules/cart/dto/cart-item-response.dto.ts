import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CartItemResponse {
  @ApiProperty({
    example: 'jdhdjdjdjf-dfhfjfhs-4djfhsjshf-744ffss',
    description: 'The ID of CartItem',
  })
  id: string;

  @ApiProperty({
    example: 10,
    description: 'The Quantity of CartItem',
  })
  quantity: number;

  @ApiProperty({
    example: 'jdhdjdjdjf-dfhfjfhs-4djfhsjshf-744ffss',
    description: 'The ID of product',
  })
  productId: string;

  @ApiProperty({
    example: 'Product 1',
    description: 'The Name of product',
  })
  productName: string;

  @ApiProperty({
    example: 'jdhdjdjdjf-dfhfjfhs-4djfhsjshf-744ffss',
    description: "The SessionID of guestUser that doesn't authenticated",
    nullable: true,
  })
  sessionId: string | null;

  @ApiProperty({
    example: 'jdhdjdjdjf-dfhfjfhs-4djfhsjshf-744ffss',
    description: 'The ID of Cart',
  })
  cartId: string;

  @ApiProperty({
    example: 'John Doe',
    description: 'The Name of user',
    nullable: true,
  })
  userName?: string | null;

  @ApiProperty({
    example: 99.99,
    description: 'The ID of CartItem',
  })
  price: number;

  @ApiProperty()
  createdAt: Date;
  @ApiProperty()
  updatedAt: Date;
}

export class CartResponse {
  @ApiProperty({
    example: 'hskhfhsshff-skhdjjhffs-sjfhskshf-shfkshfs',
    description: 'The ID of Cart',
  })
  id: string;

  @ApiProperty({
    type: CartItemResponse,
  })
  cartItems: CartItemResponse[];
 
 
  @ApiProperty()
  createdAt: Date;
  @ApiProperty()
  updatedAt: Date;
}

export class CartItemResponseApi {
  @ApiProperty({
    example: true,
  })
  sucess: boolean;

  @ApiProperty({
    type: CartItemResponse,
  })
  data: CartItemResponse;

  @ApiPropertyOptional({
    description: 'Optional message',
    nullable: true,
    required: false,
  })
  message?: string | null;
}

export class CartResponseApi {
  @ApiProperty({
    example: true,
  })
  sucess: boolean;

  @ApiProperty({
    type: CartResponse,
  })
  data: CartResponse;

  @ApiPropertyOptional({
    description: 'Optional message',
    nullable: true,
    required: false,
  })
  message?: string | null;
}
