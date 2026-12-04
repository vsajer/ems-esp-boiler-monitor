# EMS‑ESP Přehled kotle

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="custom_components/ems_esp_boiler_monitor/brand/icon.png">
  <img src="custom_components/ems_esp_boiler_monitor/brand/logo.png" width="360" alt="Logo EMS-ESP Přehled kotle">
</picture>

Samostatná česká integrace pro sledování plynového kotle v Home Assistantu přes **EMS‑ESP a MQTT**. Výchozí model je **Bosch Condens 2300i W**. Název kotle se dá změnit při instalaci i později v nastavení. Stejný panel funguje s dalšími plynovými kotli, které přes EMS‑ESP poskytují odpovídající entity.

| Část panelu | Hodnoty |
| --- | --- |
| Provoz kotle | Hořák, modulace, vytápění a oběhové čerpadlo |
| Topný okruh | Teplota výstupu, požadovaná teplota, zpátečka, venkovní teplota a tlak vody |
| Teplá voda | Stav ohřevu, teplota vody a průtok |
| Diagnostika | Provozní a poslední chybový kód, počet startů a doba chodu hořáku |

Panel načítá dostupné hodnoty živě. Kliknutím na číselný nebo stavový údaj otevřeš historii za 24 hodin, pokud ji ukládá Home Assistant. Pomlčka označuje chybějící nebo nedostupnou hodnotu. Rozsah údajů závisí na výbavě kotle, připojených čidlech a verzi EMS‑ESP.

## Náhled panelu

![Český panel EMS-ESP s ukázkovými hodnotami kotle](docs/images/prehled-kotle.png)

<!-- ha-marketplace:exclude-start -->
## Instalace přes Marketplace nebo HACS

[![Otevřít repozitář integrace v Home Assistantu](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=vsajer&repository=ems-esp-boiler-monitor&category=integration)

Odkaz otevře Marketplace nebo HACS v tvém Home Assistantu. Pokud katalog repozitář zatím nezná, potvrď přidání vlastního repozitáře jako **Integrace**. Po instalaci přidej **EMS-ESP Přehled kotle** v nastavení zařízení a služeb.

## Ruční instalace v Home Assistantu

1. V EMS‑ESP zapni MQTT a **Home Assistant MQTT Discovery**. Pro jednu bránu použij formát ID **Single instance, short name**.
2. V Home Assistantu ověř v **Nastavení → Zařízení a služby → MQTT**, že se zobrazují entity kotle.
3. [Stáhni ZIP verze 1.0.0](https://github.com/vsajer/ems-esp-boiler-monitor/archive/refs/tags/v1.0.0.zip) a rozbal ho. Složku `custom_components/ems_esp_boiler_monitor` z archivu zkopíruj do `/config/custom_components/` a restartuj Home Assistant.
4. V **Nastavení → Zařízení a služby → Přidat integraci** vyhledej **EMS-ESP Přehled kotle** a otevři novou položku v postranní nabídce.
5. U formátu ID pro více instancí nastav základ tématu MQTT podle vybrané brány. Jakmile přibudou nové entity, stiskni v panelu **Načíst entity**.

Pokud máš nainstalovaný dřívější fork, přidej tuto integraci jako novou. Panel má vlastní doménu `ems_esp_boiler_monitor`. Dřívější integraci můžeš odebrat po ověření, že nový panel zobrazuje očekávané hodnoty.

<!-- ha-marketplace:exclude-end -->

### Karta na dashboardu

```yaml
type: custom:ems-esp-boiler-card
```

Karta přebírá název z nastavení integrace. Volitelně ho lze přepsat položkou `kotel` v konfiguraci karty.

## Ověření při vývoji

```sh
python -m unittest discover -s tests
node --check custom_components/ems_esp_boiler_monitor/frontend/boiler-panel.js
```

[Dokumentace EMS‑ESP a nastavení MQTT](https://docs.emsesp.org/Configuring) · [Přehled podporovaných kotlů](https://docs.emsesp.org/Boilers) · [Licence MIT](LICENSE)
