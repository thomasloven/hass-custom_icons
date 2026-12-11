import { LitElement, html, css } from "lit";
import { customElement, property } from "lit/decorators.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { renderIconHTML } from "../helpers";

@customElement("custom-icons-icon")
class CustomIconsIcon extends LitElement {
  @property() icon;

  render() {
    return unsafeHTML(renderIconHTML(this.icon));
  }

  static get styles() {
    return css`
      :host {
        fill: currentColor;
        font-size: 2.5em;
        vertical-align: top;
        margin-right: 4px;
        transition: font-size 0.2s;
      }
      :host(:hover) {
        color: var(--accent-color);
      }
    `;
  }
}

@customElement("custom-icons-select-set-card")
export class CustomIconsSelectSetCard extends LitElement {
  @property() hass;
  @property() sets;

  @property() filter = "";

  async _toggle_set(prefix) {
    const state = this.sets[prefix].active;
    await this.hass.connection.sendMessage({
      type: "custom_icons/select",
      set: prefix,
      active: !state,
    });
  }

  _handleSearch(ev) {
    if (this.filter === ev.target.value) {
      return;
    }
    this.filter = ev.target.value ?? "";
  }

  render() {
    const _columns = {
      toggle: {
        title: "Enabled",
        sortable: true,
        template: (set) => html`
          <ha-switch
            .checked=${set.active}
            @change=${() => this._toggle_set(set.prefix)}
          >
          </ha-switch>
        `,
        type: "icon",
        valueColumn: "active",
      },
      prefix: {
        title: "prefix",
        sortable: true,
        filterable: true,
        template: (set) => html`
          <span
            style="
            font-family: monospace;
            ${set.active ? "color: var(--primary-color);" : ""}
            "
          >
            ${set.prefix}:
          </span>
        `,
      },
      name: {
        title: "Name",
        sortable: true,
        filterable: true,
        flex: 2,
        template: (set) => html`
          ${set.name}
          ${set.author
            ? html` (by
                <a
                  href="${set.author.url}"
                  target="_blank"
                  style="color: var(--primary-color);"
                >
                  ${set.author.name}
                </a>
                )`
            : ""}
        `,
      },
      sample_icons: {
        title: "Sample",
        flex: 2,
        template: (set) => html`
          ${set.sample_icons?.[0]?.renderer == "iconify"
            ? html`
                <a
                  href="https://icon-sets.iconify.design/${set.prefix}/"
                  target="_blank"
                  style="color: var(--primary-color);"
                >
                  <ha-icon .icon=${"mdi:open-in-new"}> </ha-icon>
                </a>
              `
            : ""}
          ${set.sample_icons?.map((i) => {
            return html` <custom-icons-icon .icon=${i}> </custom-icons-icon> `;
          })}
        `,
      },
    };

    const _rows = Object.keys(this.sets).map((k) => this.sets[k]);

    return html`
      <ha-card outlined header="Icon sets">
        <div class="card-content">
          <p>Only enabled icon sets will be available.</p>
          <p>Remember to refresh your browser after enabling new icon sets.</p>

          <ha-data-table
            .columns=${_columns}
            .data=${_rows}
            auto-height
            .filter=${this.filter}
          >
            <div slot="header">
              <div class="table-header">
                <ha-input-search
                  appearance="outlined"
                  .value=${this.filter}
                  @input=${this._handleSearch}
                >
                </ha-input-search>
              </div>
            </div>
          </ha-data-table>
        </div>
      </ha-card>
    `;
  }

  static get styles() {
    return css`
      .table-header {
        display: flex;
        align-items: center;
        --mdc-shape-small: 0;
        height: 56px;
        width: 100%;
        justify-content: space-between;
        padding-left: calc(
          var(--ha-space-4) + var(--data-table-inset-left, 0px)
        );
        padding-right: calc(
          var(--ha-space-4) + var(--data-table-inset-right, 0px)
        );
        gap: var(--ha-space-4);
        box-sizing: border-box;
        border-bottom: 1px solid var(--divider-color);
        overflow-x: auto;
        scrollbar-width: none;
        background: var(
          --ha-panel-toolbar-background,
          var(--ha-panel-background, var(--primary-background-color))
        );
      }
      ha-input-search {
        flex: 1;
      }
      ha-icon-button > * {
        display: flex;
        color: var(--primary-text-color);
      }
    `;
  }
}
