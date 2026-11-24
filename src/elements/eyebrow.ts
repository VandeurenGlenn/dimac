import { LiteElement, html, css } from '@vandeurenglenn/lite'

export class CustomEyebrow extends LiteElement {
  static styles = [
    css`
      :host {
        display: inline-flex;
        width: fit-content;
        padding: 0;
        color: var(--md-sys-color-primary);
        text-transform: uppercase;
        letter-spacing: 0.1em;
        font-size: 12px;
        font-weight: 700;
      }
    `
  ]

  render() {
    return html`<slot></slot>`
  }
}

customElements.define('custom-eyebrow', CustomEyebrow)
