/**
 * DTO: Resposta da Verificação de Produtos
 * Retorna quais produtos foram usados e quais podem ser editados
 */

export class ProdutoStatusDto {
  /**
   * Código de referência do produto.
   */
  codigoRef: string;

  /**
   * Indica se o produto foi usado em alguma validação.
   */
  foiUsado: boolean;

  /**
   * Quantidade de vendas validadas que usaram este produto.
   * 0 se não foi usado.
   */
  countVendasValidadas: number;

  /**
   * Indica se o produto pode ser editado (não foi usado).
   */
  podeEditar: boolean;

  /**
   * Indica se o produto pode ser removido (não foi usado).
   */
  podeRemover: boolean;
}

export class VerificarProdutosResponseDto {
  /**
   * Status de cada produto verificado.
   */
  produtos: ProdutoStatusDto[];

  /**
   * Resumo: total de produtos verificados.
   */
  total: number;

  /**
   * Resumo: quantidade de produtos que foram usados.
   */
  totalUsados: number;

  /**
   * Resumo: quantidade de produtos que podem ser editados.
   */
  totalEditaveis: number;
}

