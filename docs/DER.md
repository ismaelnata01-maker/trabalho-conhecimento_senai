# Diagrama Entidade-Relacionamento (DER)

```mermaid
erDiagram
    PRODUTO ||--o{ ENTRADA : recebe
    PRODUTO ||--o{ SAIDA : registra

    PRODUTO {
        string id PK
        string codigo UK
        string nome
        string unidadeMedida
        float valorUnitario
        int quantidadeAtual
        int estoqueMinimo
        int estoqueMaximo
        datetime criadoEm
    }

    ENTRADA {
        string id PK
        string produtoId FK
        int quantidade
        float valorUnitario
        datetime data
    }

    SAIDA {
        string id PK
        string produtoId FK
        int quantidade
        float valorUnitario
        datetime data
    }
```

## Cardinalidades
- Um produto pode possuir zero ou muitas entradas; cada entrada pertence a exatamente um produto.
- Um produto pode possuir zero ou muitas saídas; cada saída pertence a exatamente um produto.
- `Produto.id` é a chave primária.
- `Produto.codigo` é único para impedir duplicidade de cadastro.
- `Entrada.produtoId` e `Saida.produtoId` são chaves estrangeiras.
