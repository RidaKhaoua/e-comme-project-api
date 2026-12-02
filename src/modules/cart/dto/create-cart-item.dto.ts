import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Min,
} from 'class-validator';

export class CreateCartIemDto {
  @ApiPropertyOptional({
    example: 'hdkfkskjh-dkkfhkjjshs-lshfhsls',
    description: 'The sessionId',
    required: false,
  })
  @IsOptional()
  @IsString()
  sessionId?: string;
  @ApiProperty({
    example: 'hdhfkshfkssf-4qfjq44qfjq-qlhfhqlhfq',
    description: 'The ProductID',
    required: true,
  })
  @IsString()
  @IsNotEmpty({ message: 'ProductId is reuquired' })
  productId: string;

  @ApiProperty({
    example: 10,
    description: 'The Quantity of Product',
    required: true,
    minimum: 1,
  })
  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty({ message: 'Quantity is required' })
  @IsPositive({ message: 'The quantity should be positive' })
  @Min(1)
  quantity: number;

  @ApiProperty({
    example: 99.99,
    description: 'The Price of Product',
    required: true,
    minimum: 1,
  })
  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'The Number has a max Decimal Places 2' },
  )
  @IsNotEmpty({ message: 'Price is required' })
  @Min(1)
  price: number;
}
