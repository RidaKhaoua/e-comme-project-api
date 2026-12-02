import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Min,
} from 'class-validator';

export class UpdateCartItemQuantityDto {

  @ApiProperty({
    example: 5,
    description: 'The Quantity of Product',
    required: true,
  })
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  @Min(1)
  quantity: number;

  @ApiProperty({
    example: 'ddkdhfhfkhf-ddffkhhfd-hfdhfkhd',
    description: 'The sessionId of guestUser',
  })
  @IsString()
  @IsOptional()
  sessionId: string;
}
