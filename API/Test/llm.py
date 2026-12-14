from LLM.Training import identify_post_type
def test_classifier():
    exemplos = [
        {
            "title": "Faturamento anual por setor",
            "description": "Comparação entre os departamentos de vendas e marketing no último ano."
        },
        {
            "title": "Distribuição de gastos mensais",
            "description": "Porcentagem do orçamento dividida entre aluguel, alimentação e lazer."
        },
        {
            "title": "Evolução de usuários ativos",
            "description": "Crescimento diário de acessos na plataforma ao longo de 30 dias."
        }
    ]

    print("--- INICIANDO TESTE DA IA ---")
    for item in exemplos:
        resultado = identify_post_type(
            title=item["title"],
            description=item["description"]
        )
        print(f"Título: {item['title']}")
        print(f"Resultado: {resultado}\n")

if __name__ == "__main__":
    test_classifier()
