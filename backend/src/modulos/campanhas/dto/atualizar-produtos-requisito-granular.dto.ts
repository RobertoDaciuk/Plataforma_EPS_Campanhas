/**
 * DTO: Atualização Granular de Produtos do Requisito
 * Permite adicionar, editar e remover produtos de forma seletiva
 * 
 * Regras:
 * - Adicionar: Sempre permitido (novos códigos)
 * - Editar: Apenas produtos que NÃO foram usados em validações
 * - Remover: Apenas produtos que NÃO foram usados em validações
 */

import {
  IsArray,
  IsOptional,
  ValidateNested,
  IsString,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ProdutoRequisitoDto } from './produto-requisito.dto';

export class AtualizarProdutosRequisitoGranularDto {
  /**
   * Produtos a serem adicionados (novos códigos).
   * Sempre permitido, mesmo que outros produtos tenham sido usados.
   * 
   * @example [{ codigoRef: "LENTE-001", pontosReais: 150.00 }]
   */
  @IsArray({ message: 'adicionar deve ser um array' })
  @ValidateNested({ each: true })
  @Type(() => ProdutoRequisitoDto)
  @IsOptional()
  adicionar?: ProdutoRequisitoDto[];

  /**
   * Produtos a serem editados (alterar pontosReais).
   * Apenas produtos que NÃO foram usados em validações podem ser editados.
   * 
   * @example [{ codigoRef: "LENTE-002", pontosReais: 200.00 }]
   */
  @IsArray({ message: 'editar deve ser um array' })
  @ValidateNested({ each: true })
  @Type(() => ProdutoRequisitoDto)
  @IsOptional()
  editar?: ProdutoRequisitoDto[];

  /**
   * Códigos de referência de produtos a serem removidos.
   * Apenas produtos que NÃO foram usados em validações podem ser removidos.
   * 
   * @example ["LENTE-003", "LENTE-004"]
   */
  @IsArray({ message: 'remover deve ser um array de strings' })
  @IsString({ each: true, message: 'Cada código de produto deve ser uma string' })
  @IsNotEmpty({ each: true, message: 'Código de produto não pode estar vazio' })
  @IsOptional()
  remover?: string[];

  /**
   * ID da sessão de staging para importação em massa (compatibilidade com método antigo).
   * Se fornecido, adiciona todos os produtos da sessão.
   * 
   * @example "session-123-456"
   */
  @IsString({ message: 'importSessionId deve ser uma string' })
  @IsOptional()
  importSessionId?: string;
}

