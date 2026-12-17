/* Relatórios de Transparência Salarial e de Critérios Remuneratórios (Lei nº 14.611/2023).
   O Ministério do Trabalho e Emprego gera o relatório da EcoBrooks no Portal Emprega Brasil em março e em setembro.
   Para publicar: salve o PDF em docs/transparencia/ e acrescente um bloco no início da lista (o mais recente primeiro).
   Os números do "resumo" são copiados do próprio PDF. */
window.RELATORIOS_SALARIAIS = [
  {
    periodo: '1º semestre de 2026',
    arquivo: 'docs/transparencia/relatorio-transparencia-salarial-2026-1.pdf',
    fonte: 'MTE: eSocial, RAIS Mensal (dezembro/2025) e Portal Emprega Brasil (fevereiro/2026)',
    resumo: {
      trabalhadores: 1245, dataBase: '31/12/2025',
      salarioMediano: 97.8, remuneracaoMedia: 86.3,
      mulheres: 48.3, homens: 51.7,
      composicao: [['Mulheres não negras', 7.7, 'f'], ['Mulheres negras', 40.6, 'f'], ['Homens não negros', 8.4, 'm'], ['Homens negros', 43.3, 'm']],
      grupos: [
        ['Dirigentes e gerentes', 78.7, 78.7],
        ['Profissionais de nível superior', null, null],
        ['Técnicos de nível médio', null, null],
        ['Serviços administrativos', 81.6, 100.0],
        ['Atividades operacionais', 87.0, 97.8]
      ],
      criterios: ['Tempo de experiência profissional'],
      acoes: ['Apoio ao compartilhamento de obrigações familiares para ambos os sexos']
    }
  }
];
