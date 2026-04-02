import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage {
  status = 'Idle';

  constructor() {}

  private buildHtmlString(css: string): string {
    return `
    
    <div class="pdf-page">
    <style>${css}</style>

  <div class="hero">
    <div class="badge">HTML string + CSS + icons</div>
    <h2 class="section-title">PDF from FULL HTML string</h2>
    <p class="section-text">Hero uses CSS background-image (gradient + data-URI SVG pattern).</p>
  </div>

  <div class="pdf-row">
    <div class="pdf-col col-local">
      <h3 class="section-title">Local icon (bg-image)</h3>
      <p class="section-text">Icon is a CSS background-image using data URI.</p>
    </div>
    <div class="pdf-col col-internet">
      <h3 class="section-title">Internet icon (bg-image)</h3>
      <ul class="section-list">
        <li>CSS background-image test.</li>
        <li>Data URI source.</li>
        <li>No img tag used.</li>
      </ul>
    </div>
  </div>

  <table class="info-table">
    <thead>
      <tr>
        <th class="icon-cell">Icon</th>
        <th>Item</th>
        <th>Type</th>
        <th>How it renders</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="icon-cell"><span class="table-icon table-icon-local"></span></td>
        <td>Local Badge</td>
        <td>background-image (data URI)</td>
        <td>CSS background-image on span element.</td>
      </tr>
      <tr>
        <td class="icon-cell"><span class="table-icon table-icon-internet"></span></td>
        <td>Internet Icon</td>
        <td>background-image (data URI)</td>
        <td>CSS background-image on span element.</td>
      </tr>
    </tbody>
  </table>

  <div class="check-row">
    <div class="check-item check-green">background-color: green</div>
    <div class="check-item check-yellow">background-color: yellow</div>
    <div class="check-item check-red">background-color: red</div>
    <div class="check-item check-blue">background-color: blue</div>
  </div>

</div>`;
  }

  async generatePdfFromString(): Promise<void> {
    this.status = 'Generating...';
    try {
      const cssUrl = new URL('assets/pdf/pdf-report.css', document.baseURI)
        .href;
      const cssRes = await fetch(cssUrl);
      if (!cssRes.ok) {
        throw new Error(`Failed to load pdf-report.css: ${cssRes.status}`);
      }
      const css = await cssRes.text();

      const { default: html2pdf } = await import('html2pdf.js');

      await html2pdf()
        .set({
          margin: 10,
          filename: 'ionic-html-string-example.pdf',
          image: { type: 'jpeg', quality: 1 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            imageTimeout: 0,
            backgroundColor: '#ffffff',
            // html2pdf sets .html2pdf__overlay { opacity: 0 }; that makes the capture fully transparent → white PDF
            onclone: (clonedDoc: Document, element: HTMLElement) => {
              clonedDoc.querySelectorAll('.html2pdf__overlay').forEach((el) => {
                (el as HTMLElement).style.opacity = '1';
              });
              let node: HTMLElement | null = element;
              while (node) {
                node.style.opacity = '1';
                node = node.parentElement;
              }
            },
          },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        })
        .from(this.buildHtmlString(css))
        .save();
      this.status = 'Done: ionic-html-string-example.pdf';
    } catch (error) {
      console.error('PDF generation failed:', error);
      this.status = 'Failed. Check console.';
    }
  }
}
