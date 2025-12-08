/**
 * DTO: Verificar Status de Produtos
 * Usado para verificar quais produtos foram usados em validações
 */

import {
  IsArray,
  IsString,
  IsNotEmpty,
} from 'class-validator';

export class VerificarProdutosDto {
  /**
   * Lista de códigos de referência a serem verificados.
   * 
   * @example ["LENTE-001", "LENTE-002", "LENTE-003"]
   */
  @IsArray({ message: 'codigosRef deve ser um array' })
  @IsString({ each: true, message: 'Cada código deve ser uma string' })
  @IsNotEmpty({ each: true, message: 'Código não pode estar vazio' })
  codigosRef: string[];
}

