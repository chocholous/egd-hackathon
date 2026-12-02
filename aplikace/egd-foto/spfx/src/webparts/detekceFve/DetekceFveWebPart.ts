// Web part Detekce FVE — tenký obal: UI a logika jsou generované z kořenové appky (ui.ts, detector.ts; viz overeni/port.py).
import { Version } from '@microsoft/sp-core-library';
import { type IPropertyPaneConfiguration, PropertyPaneTextField } from '@microsoft/sp-property-pane';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
import { DisplayMode } from '@microsoft/sp-core-library';
import { configure } from './detector';
import { configureStore } from './store';
import { configureEru } from './eru';
import { configureOsm } from './osm';
import { configurePlace } from './place';
import { configurePv } from './pv';
import { configureOrtho } from './ortofoto';
import { CSS, HTML, mount } from './ui';

export interface IDetekceFveWebPartProps { assetBaseUrl: string; }

// Výchozí umístění modelů a wasm: <web>/SiteAssets/egd-foto/ (přepíše vlastnost assetBaseUrl).
const DEFAULT_ASSET_SUBPATH = '/SiteAssets/egd-foto/';
const STYLE_ID = 'egdfve-style';
// Ve WebView režimu (?env=WebView, bez rámce SharePointu) zabere appka celé okno místo úzké sekce stránky.
// Při editaci stránky ani v běžném zobrazení se nic nemění.
const FULL_CSS = '.egdfve.egdfve-full{position:fixed;inset:0;z-index:1000;overflow:auto}';

export default class DetekceFveWebPart extends BaseClientSideWebPart<IDetekceFveWebPartProps> {
  private unmount?: () => void;

  private assetBase(): string {
    const p = (this.properties.assetBaseUrl || '').trim();
    return p || this.context.pageContext.web.absoluteUrl + DEFAULT_ASSET_SUBPATH;
  }

  public render(): void {
    if (!document.getElementById(STYLE_ID)) {
      const st = document.createElement('style'); st.id = STYLE_ID; st.textContent = CSS + FULL_CSS; document.head.appendChild(st);
    }
    configure(this.assetBase());
    configureEru(this.assetBase().replace(/\/?$/, '/') + 'eru-fve.json.gz'); // index registru ERÚ (eru/eru_index.py), měsíčně
    const base = this.assetBase().replace(/\/?$/, '/'); // předpočítaná data celé ČR (skripty v kořeni repa, aktualizace měsíčně)
    configureOsm(base + 'osm-solar.json.gz');             // OSM fotovoltaiky (osm/osm_index.py z extraktu Geofabrik)
    configurePlace({ meta: base + 'ruian-meta.json.gz', npu: base + 'npu-ochrana.json.gz', nature: base + 'priroda.json.gz' }); // číselníky RÚIAN, památky NPÚ, ochrana přírody
    configurePv(base + 'pvgis-cz.json.gz');               // výroba FVE z PVGIS po 1 km (pvgis/pvgis_grid.py)
    configureOrtho({ sheets: base + 'orto-listy.json.gz' }); // mapové listy ortofota: datum snímku v místě (ortofoto/orto_index.py)
    configureStore(this.context.pageContext.web.absoluteUrl); // uložené kontroly: seznam PvChecks + knihovna PvCheckFiles v tomto webu
    if (this.unmount) return;
    this.domElement.innerHTML = HTML;
    const env = new URLSearchParams(window.location.search).get('env');
    if (env && env.toLowerCase() === 'webview' && this.displayMode === DisplayMode.Read) this.domElement.querySelector('.egdfve')?.classList.add('egdfve-full');
    this.unmount = mount(this.domElement) as () => void;
  }

  protected onDispose(): void {
    if (this.unmount) { this.unmount(); this.unmount = undefined; }
    super.onDispose();
  }

  protected get dataVersion(): Version { return Version.parse('1.0'); }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return {
      pages: [{
        header: { description: 'Detekce FVE — umístění modelů a wasm' },
        groups: [{
          groupName: 'Soubory modelů',
          groupFields: [PropertyPaneTextField('assetBaseUrl', {
            label: 'URL složky s models.json, modely .onnx a ort .wasm',
            description: `Prázdné = <web>${DEFAULT_ASSET_SUBPATH}`,
          })],
        }],
      }],
    };
  }
}
