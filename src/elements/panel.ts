import { LiteElement, property, html, css } from '@vandeurenglenn/lite'
export class CustomPanel extends LiteElement {
  @property({ type: String }) accessor title = ''
  @property({ type: String }) accessor description = ''

  static styles = [
    css`
      :host {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: clamp(28px, 5vw, 72px);
        align-items: stretch;
        margin-top: 56px;
      }

      @media (max-width: 900px) {
        :host {
          display: flex;
          flex-direction: column;
          gap: 18px;
          margin-top: 32px;
        }
      }
    `
  ]

  render() {
    return html`<slot></slot>`
  }
}

customElements.define('custom-panel', CustomPanel)
