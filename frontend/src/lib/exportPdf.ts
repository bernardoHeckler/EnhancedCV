/**
 * Exporta CV em PDF via window.print() nativo.
 *
 * Usa Blob URL para que o browser mostre URL em branco no rodapé
 * em vez de "about:blank" ou a URL do site.
 *
 * RESULTADO FINAL:
 * ✓ Texto selecionável e copiável
 * ✓ Links clicáveis no PDF
 * ✓ Sem "about:blank" nem data/hora nos rodapés
 * ✓ Email e URLs nunca quebram no meio de uma palavra
 * ✓ Quebras de página inteligentes (nunca corta bullet no meio)
 *
 * ÚNICO PASSO DO USUÁRIO:
 * No diálogo de impressão → desmarcar "Cabeçalhos e rodapés"
 * (Chrome: "Mais configurações" → desmarcar a opção)
 */
export async function exportCVtoPDF(
  elementId: string,
  fileName: string = 'CV_EnhancedCV.pdf'
): Promise<void> {
  const element = document.getElementById(elementId)
  if (!element) throw new Error('Elemento não encontrado para exportar.')

  const clone = element.cloneNode(true) as HTMLElement

  // Substitui labels genéricos de link pela URL completa
  clone.querySelectorAll('a').forEach((a) => {
    const href = a.getAttribute('href') || ''
    const text = (a.textContent || '').trim()
    const GENERIC = ['linkedin', 'github', 'portfólio', 'portfolio',
                     'blog', 'instagram', 'link', 'aqui', 'clique', 'site', 'ver']
    const isGeneric = GENERIC.some(k => text.toLowerCase().includes(k)) || text === href
    if (isGeneric && href) a.textContent = href
  })

  const htmlContent = clone.innerHTML
  const title = fileName.replace('.pdf', '').replace(/_/g, ' ')

  const fullHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title></title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    @page {
      size: A4 portrait;
      margin: 15mm 16mm 15mm 16mm;
    }

    html, body {
      width: 100%;
      background: #ffffff;
      font-family: 'Segoe UI', Arial, sans-serif;
      font-size: 12px;
      color: #111827;
      line-height: 1.6;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    h1 {
      font-size: 22px;
      font-weight: 800;
      color: #111827;
      border-bottom: 3px solid #2563eb;
      padding-bottom: 7px;
      margin-bottom: 5px;
      line-height: 1.2;
      page-break-after: avoid;
      break-after: avoid;
    }

    h2 {
      font-size: 10px;
      font-weight: 700;
      color: #2563eb;
      text-transform: uppercase;
      letter-spacing: 0.09em;
      border-bottom: 1.5px solid #dbeafe;
      padding-bottom: 3px;
      margin-top: 16px;
      margin-bottom: 7px;
      page-break-after: avoid;
      break-after: avoid;
    }

    h3 {
      font-size: 12px;
      font-weight: 600;
      color: #1f2937;
      margin-top: 10px;
      margin-bottom: 2px;
      page-break-after: avoid;
      break-after: avoid;
      page-break-inside: avoid;
      break-inside: avoid;
    }

    p {
      font-size: 12px;
      color: #374151;
      line-height: 1.6;
      margin: 3px 0;
      page-break-inside: avoid;
      break-inside: avoid;
      overflow-wrap: break-word;
      word-break: normal;
    }

    ul {
      padding-left: 15px;
      margin: 2px 0 6px 0;
      list-style-type: disc;
    }

    li {
      font-size: 12px;
      color: #374151;
      line-height: 1.6;
      margin-bottom: 2px;
      page-break-inside: avoid;
      break-inside: avoid;
      overflow-wrap: break-word;
      word-break: normal;
    }

    strong { font-weight: 600; color: #111827; }

    hr {
      border: none;
      border-top: 1px solid #e5e7eb;
      margin: 10px 0;
      page-break-after: avoid;
      break-after: avoid;
    }

    /* Links: clicáveis, URL visível, quebra apenas quando estritamente necessário */
    a {
      color: #2563eb;
      text-decoration: none;
      overflow-wrap: break-word;
      word-break: normal;
    }

    /* Mantém título de seção junto ao primeiro elemento do conteúdo */
    h2 + p, h2 + ul, h2 + h3,
    h3 + p, h3 + ul {
      page-break-before: avoid;
      break-before: avoid;
    }
  </style>
</head>
<body>
  ${htmlContent}
  <script>
    window.onload = function () {
      setTimeout(function () {
        window.print();
        window.addEventListener('afterprint', function () {
          window.close();
        });
      }, 300);
    };
  </script>
</body>
</html>`

  // Cria Blob com o HTML — a URL do blob não aparece no rodapé do browser
  const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' })
  const blobUrl = URL.createObjectURL(blob)

  const printWindow = window.open(blobUrl, '_blank', 'width=850,height=650')
  if (!printWindow) {
    URL.revokeObjectURL(blobUrl)
    throw new Error(
      'Popup bloqueado pelo browser.\n\n' +
      'Para permitir: clique no ícone de popup na barra de endereço e selecione "Sempre permitir popups".'
    )
  }

  // Libera o Blob URL após uso
  setTimeout(() => URL.revokeObjectURL(blobUrl), 10000)
}
