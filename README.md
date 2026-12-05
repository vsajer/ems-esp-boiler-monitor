# Přehled topení pro EMS‑ESP

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="custom_components/ems_esp_boiler_monitor/brand/icon.png">
  <img src="custom_components/ems_esp_boiler_monitor/brand/icon.png" width="110" alt="Logo Přehled topení">
</picture>

Samostatná česká integrace pro sledování plynového kotle v Home Assistantu přes **EMS‑ESP a MQTT**. Výchozí model je **Bosch Condens 2300i W**. Název kotle se dá změnit při instalaci i později v nastavení. Stejný panel funguje s dalšími plynovými kotli, které přes EMS‑ESP poskytují odpovídající entity.

| Část panelu | Hodnoty |
| --- | --- |
| Provoz kotle | Hořák, modulace, vytápění a oběhové čerpadlo |
| Topný okruh | Teplota výstupu, požadovaná teplota, zpátečka, venkovní teplota a tlak vody |
| Teplá voda | Stav ohřevu, teplota vody a průtok |
| Diagnostika | Provozní a poslední chybový kód, počet startů a doba chodu hořáku |

Panel načítá dostupné hodnoty živě. Kliknutím na číselný nebo stavový údaj otevřeš historii v rozsahu od 6 hodin do 3 dnů, pokud ji ukládá Home Assistant. Pomlčka označuje chybějící nebo nedostupnou hodnotu. Rozsah údajů závisí na výbavě kotle, připojených čidlech a verzi EMS‑ESP.

## Funkce a náhledy

![Provozní přehled s hydraulickým schématem a ukázkovými daty](docs/images/panel-desktop.png)

[Mobilní náhled](docs/images/panel-mobile.png) · [Světlé schéma v režimu 2.5D](docs/images/panel-svetly.png) · [Editor a připojování okruhů](docs/images/schema-editor.png)

- **Přehled** spojuje klíčové hodnoty, tok tepla a animované schéma. Vedle jsou vysvětlení provozu a události. Klepnutím na prvek se otevře jeho popis a historie příslušné hodnoty. Vzhled přebírá téma Home Assistantu a jde přepnout. Schéma lze přiblížit a přepnout mezi plochým a plastickým zobrazením.
- **Schéma → Upravit schéma** otevře editor pro správce. Přidej kotel, radiátor, zásobník nebo jiné prvky. Přesuň je po mřížce nebo je zarovnej pomocí vodicích čar. Po volbě druhu potrubí klikni na výchozí a cílový port. Vybraná trasa nabízí tažné úchyty rovných úseků, ohybů a nastavení barev i animace. U prvků lze přesunout štítek s hodnotou, otáčet je a zrcadlit.
- **Průvodce** nabídne sestavu s průtokovým ohřevem, samotným vytápěním, zásobníkem nebo podlahovým okruhem. Sestavy obsahují připojovací hrdla a zakreslený odvod spalin uvnitř plynového kotle. V sestavě se zásobníkem je zakreslená i topná spirála.
- Řez kotlem ukazuje hořák, výměník a vnitřní potrubí. Výkon hořáku se zobrazuje jako modulace v procentech. Teplota kotle a spalin se zobrazí podle dostupnosti příslušných entit EMS‑ESP (`boiltemp` a `exhausttemp`). Schéma je orientační přehled pro sledování instalace.
- **Uložit na server** uloží rozložení v Home Assistantu. Editor umožňuje vrátit změny, obnovit posledních deset předchozích uložených rozložení a přenést nastavení pomocí souboru JSON.
- **Provoz a údržba** umí vysvětlit aktuální režim, přehrát zaznamenaných 6 hodin až 3 dny, ukázat pozorovanou topnou křivku a hlídat termíny údržby. Simulace má ukázkové scénáře pro zimu, přechodné období, teplou vodu a výpadek brány.
- **Spotřeba plynu** potřebuje kumulativní entitu plynoměru s historií v Recorderu. Lze porovnat dvě navazující týdenní období. Zaokrouhlené náklady vycházejí ze zadané ceny za jednotku plynoměru.
- **Provozní záznamy** zachycují změny režimu, dostupnosti, poslední chybový kód, nastavené meze tlaku a termíny údržby. Událost `ems_esp_boiler_monitor_message` lze použít v automatizacích Home Assistantu. Tlakové meze jsou volitelné a slouží ke sledování.

<!-- ha-marketplace:exclude-start -->
## Instalace přes Marketplace nebo HACS

[![Otevřít repozitář integrace v Home Assistantu](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=vsajer&repository=ems-esp-boiler-monitor&category=integration)

Odkaz otevře Marketplace nebo HACS v tvém Home Assistantu. Pokud katalog repozitář zatím nezná, potvrď přidání vlastního repozitáře jako **Integrace**. Po instalaci přidej **Přehled topení** v nastavení zařízení a služeb.

## Ruční instalace v Home Assistantu

1. V EMS‑ESP zapni MQTT a **Home Assistant MQTT Discovery**. Pro jednu bránu použij formát ID **Single instance, short name**.
2. V Home Assistantu ověř v **Nastavení → Zařízení a služby → MQTT**, že se zobrazují entity kotle.
3. [Stáhni instalační ZIP](https://github.com/vsajer/ems-esp-boiler-monitor/releases/latest/download/ems_esp_boiler_monitor.zip) a rozbal jeho obsah do složky `/config/custom_components/ems_esp_boiler_monitor/`. Potom restartuj Home Assistant.
4. V **Nastavení → Zařízení a služby → Přidat integraci** vyhledej **Přehled topení** a otevři novou položku v postranní nabídce.
5. U formátu ID pro více instancí nastav základ tématu MQTT podle vybrané brány. Jakmile přibudou nové entity, stiskni v panelu **Načíst entity**.

Pokud máš nainstalovaný dřívější fork, přidej tuto integraci jako novou. Panel má vlastní doménu `ems_esp_boiler_monitor`. Dřívější integraci můžeš odebrat po ověření, že nový panel zobrazuje očekávané hodnoty.

<!-- ha-marketplace:exclude-end -->

### Karta na dashboardu

```yaml
type: custom:ems-esp-boiler-card
```

Karta přebírá název z nastavení integrace. Volitelně ho lze přepsat položkou `kotel` v konfiguraci karty. Lze také zvolit počáteční pohled pomocí `view: schema` nebo `view: operation`.

### Kompaktní schéma na libovolném dashboardu

V editoru dashboardu přidej kartu **EMS-ESP Schéma kotle** nebo použij ruční YAML konfiguraci:

```yaml
type: custom:ems-esp-boiler-schema-card
title: Schéma kotle
```

Kartu můžeš přidat do více pohledů nebo dashboardů. Ukazuje uložené schéma a živé hodnoty výstupu, zpátečky a modulace hořáku. Změny uložené ze stránky **Schéma** se promítnou do zobrazených karet. Položka `title` je volitelná a prázdný řetězec titulek skryje.

### Potrubí, armatury a bojler

- V editoru vyber trubku. Čtvercový úchyt posouvá rovný úsek, kulatý úchyt mění ohyb. Volbou **Obnovit automatickou trasu** se smažou ručně vložené ohyby. Připojená hrdla mají barvu trubky.
- Nabídka **Přidat prvek** obsahuje vodoměr, plynoměr a uzávěr. U měřidel přiřaď senzor s počítadlem nebo průtokem. Plynoměr v nákresu může převzít senzor z provozního přehledu. Uzávěr s přiřazenou entitou zobrazuje stav. Radiátor má horní i dolní hrdlo vlevo i vpravo.
- U vybraného prvku změň položku **Velikost prvku** v rozmezí 60 až 220 %. Hrdla se pohybují spolu s prvkem.
- Zásobník může mít teplovodní spirálu, elektrickou spirálu nebo obě. Pro elektrický ohřev přiřaď zvlášť stav topení, okamžitý příkon a denní čítač energie. Příkon se zobrazuje ve W a dnešní spotřeba v kWh. Pro dnešní spotřebu vyber entitu, která se vynuluje na začátku dne.

### Rozložení editoru a nové zdroje tepla

Nastavení vybraného prvku a přiblížení jsou nad plátnem. Ve výchozím měřítku se schéma vejde na šířku panelu. Při zvětšení se posouvá přímo v plátně. Mřížku, průvodce a import najdeš pod **Nastavení editoru**.

- Tloušťku potrubí nastavíš samostatně u každé trubky. Po výběru prvku můžeš jeho velikost nastavit až na 220 %.
- Zdroje tepla zahrnují plynový a elektrický kotel, kotel na tuhá paliva, peletový kotel s podavačem a tepelné čerpadlo. V editoru mají spodní hrdla. U plynového kotle je odvod spalin zakreslený uvnitř. Venkovní a vnitřní jednotku tepelného čerpadla lze vkládat samostatně nebo společně s propojením.
- Animace kotle a jednotek reaguje na přiřazený stav provozu. Plynový kotel ve výchozím stavu používá údaj hořáku z EMS‑ESP. U kombinovaného bojleru lze stav teplovodního a elektrického ohřevu nastavit zvlášť.
- Bojlery mají přívod studené a výstup teplé vody zespodu. U teplovodní spirály jsou obě topná hrdla z boku. Vodoměr a plynoměr ukazují hodnotu senzoru přímo na číselníku.
- Při otevření starého schématu se přesunutá hrdla přepojí automaticky. U těchto spojů se znovu vypočítá trasa. Samostatný kouřovod z výchozí sestavy se nahradí vnitřním zakreslením v kotli.

### Jazyk rozhraní

Panel, karty, editor a nastavení podporují češtinu, angličtinu, němčinu, polštinu a slovenštinu. Panel sleduje jazyk uživatelského profilu Home Assistantu. Název v postranní nabídce sleduje jazyk systému. Vlastní názvy zařízení a komponent zůstávají tak, jak byly uložené.

Výchozí potrubí a hrdla mají tenčí kresbu. Při zobrazení starých tras se krátké odskoky mezi rovnoběžnými úseky sloučí tam, kde to dovolí poloha hrdel.

## Ověření při vývoji

```sh
python -m pip install voluptuous==0.15.2
python -m unittest discover -s tests
node --input-type=module --check < custom_components/ems_esp_boiler_monitor/frontend/boiler-panel.js
node --test tests/test_operation.mjs
```

[Dokumentace EMS‑ESP a nastavení MQTT](https://docs.emsesp.org/Configuring) · [Přehled podporovaných kotlů](https://docs.emsesp.org/Boilers) · [Licence MIT](LICENSE)
