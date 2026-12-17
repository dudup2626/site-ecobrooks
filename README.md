# Site institucional — EcoBrooks Soluções Sustentáveis

Site de uma página da EcoBrooks com animações guiadas pela rolagem: as fotos dos serviços começam como desenho e ganham cor, a frente de trabalho do aterro é montada passo a passo e o prédio público é limpo enquanto a página desce.

## Serviços apresentados
- Coleta de resíduos sólidos urbanos
- Varrição
- Capina e roçada
- Entulho e galhada
- Operação de aterro sanitário
- Limpeza predial

## Estrutura
| Arquivo | Para que serve |
|---|---|
| `index.html` | Página completa (HTML, CSS e o script principal) |
| `reveal.js` | Transição desenho → foto em WebGL, ativa só perto da tela |
| `cena.js` | Cena desenhada do aterro: descarga, espalhamento, compactação e cobertura |
| `servicos/` | Páginas de cada serviço (começando pela Coleta): desenho autoral animado, demonstração em etapas, mapa do roteiro e galeria |
| `contratos.html` | Contratos públicos com mapa, filtros e link para o PNCP (dados em `dados/contratos.js`) |
| `transparencia.html` | Portal de transparência: relatório de transparência salarial (PDFs em `docs/transparencia/`, lista em `dados/transparencia.js`), compromissos e dados da empresa |
| `img/` | Fotos reais, desenhos gerados a partir delas, logo e vídeo da frota |

Bibliotecas carregadas por CDN: GSAP + ScrollTrigger, Lenis e Lucide. Fontes: Anton e Archivo (Google Fonts).

## Rodar localmente
Abra a pasta com qualquer servidor estático, por exemplo:

```bash
python3 -m http.server 8000
```

e acesse `http://localhost:8000`.

## Publicação
Publicado pelo GitHub Pages a partir da branch `main` (pasta raiz).
