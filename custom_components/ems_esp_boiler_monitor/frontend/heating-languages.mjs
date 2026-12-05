// Czech source text, English, German, Polish and Slovak.
const rows = `
Přehled topení|Heating Overview|Heizungsübersicht|Przegląd ogrzewania|Prehľad kúrenia
Přehled kotle|Heating Overview|Heizungsübersicht|Przegląd ogrzewania|Prehľad kúrenia
EMS-ESP Schéma topení|EMS-ESP Heating Diagram|EMS-ESP Heizungsschema|EMS-ESP Schemat ogrzewania|EMS-ESP Schéma kúrenia
Přehled|Overview|Übersicht|Przegląd|Prehľad
Schéma|Diagram|Schema|Schemat|Schéma
Schéma kotle|Heating diagram|Heizungsschema|Schemat ogrzewania|Schéma kúrenia
Provoz a údržba|Operation and maintenance|Betrieb und Wartung|Praca i konserwacja|Prevádzka a údržba
Pohledy kotle|Heating views|Heizungsansichten|Widoki ogrzewania|Zobrazenia kúrenia
Otevřít nabídku Home Assistantu|Open Home Assistant menu|Home-Assistant-Menü öffnen|Otwórz menu Home Assistanta|Otvoriť ponuku Home Assistanta
Celá obrazovka|Full screen|Vollbild|Pełny ekran|Celá obrazovka
Přepnout světlý a tmavý vzhled|Toggle light and dark themes|Helles und dunkles Design wechseln|Przełącz jasny i ciemny motyw|Prepnúť svetlý a tmavý vzhľad
Přepnout vzhled|Switch theme|Design wechseln|Zmień motyw|Prepnúť vzhľad
Kompaktní živé hydraulické schéma z editoru.|Live compact hydraulic diagram from the editor.|Kompaktes Live-Hydraulikschema aus dem Editor.|Kompaktowy schemat hydrauliczny na żywo z edytora.|Kompaktná živá hydraulická schéma z editora.
Živé hodnoty a historie plynového kotle připojeného přes EMS‑ESP.|Live values and history for a gas boiler connected via EMS‑ESP.|Live-Werte und Verlauf eines über EMS‑ESP verbundenen Gaskessels.|Wartości na żywo i historia kotła gazowego połączonego przez EMS‑ESP.|Živé hodnoty a história plynového kotla pripojeného cez EMS‑ESP.
Celá obrazovka není dostupná|Full screen is unavailable|Vollbild ist nicht verfügbar|Pełny ekran jest niedostępny|Celá obrazovka nie je dostupná
Zobrazení na celé obrazovce není v tomto okně dostupné.|Full screen is unavailable in this window.|Vollbild ist in diesem Fenster nicht verfügbar.|Pełny ekran jest niedostępny w tym oknie.|Zobrazenie na celej obrazovke nie je v tomto okne dostupné.
Načítám entity kotle…|Loading boiler entities…|Kesselentitäten werden geladen…|Ładowanie encji kotła…|Načítavam entity kotla…
Načíst entity|Reload entities|Entitäten neu laden|Wczytaj encje ponownie|Načítať entity
Načtení entit se nezdařilo. Zkus je načíst znovu.|Failed to load entities. Try reloading them.|Entitäten konnten nicht geladen werden. Lade sie erneut.|Nie udało się wczytać encji. Spróbuj ponownie.|Entity sa nepodarilo načítať. Skús ich načítať znova.
Entity kotle jsou nalezené, ale hodnoty jsou nedostupné.|Boiler entities were found, but their values are unavailable.|Kesselentitäten wurden gefunden, ihre Werte sind jedoch nicht verfügbar.|Znaleziono encje kotła, ale ich wartości są niedostępne.|Entity kotla sa našli, ale ich hodnoty sú nedostupné.
Žádné entity kotle. Zkontroluj MQTT Discovery a základ tématu v integraci.|No boiler entities. Check MQTT discovery and the integration’s base topic.|Keine Kesselentitäten. Prüfe MQTT Discovery und das Basistopic der Integration.|Brak encji kotła. Sprawdź MQTT Discovery i temat bazowy integracji.|Žiadne entity kotla. Skontroluj MQTT Discovery a základ témy v integrácii.
EMS‑ESP tuto hodnotu nezpřístupňuje.|EMS‑ESP does not expose this value.|EMS‑ESP stellt diesen Wert nicht bereit.|EMS‑ESP nie udostępnia tej wartości.|EMS‑ESP túto hodnotu nesprístupňuje.
Ukázková data · skutečný kotel se neovládá.|Demo data · the real boiler is unaffected.|Demodaten · der echte Kessel wird nicht gesteuert.|Dane demonstracyjne · bez sterowania rzeczywistym kotłem.|Ukážkové údaje · skutočný kotol sa neovláda.
Ukázkový režim|Demo mode|Demomodus|Tryb demonstracyjny|Ukážkový režim
Ukázka výpadku MQTT|Simulated MQTT outage|Simulierter MQTT-Ausfall|Symulowana awaria MQTT|Ukážka výpadku MQTT
Simulace|Simulation|Simulation|Symulacja|Simulácia
Scénář|Scenario|Szenario|Scenariusz|Scenár
Tempo|Speed|Tempo|Tempo|Tempo
Živá data|Live data|Live-Daten|Dane na żywo|Živé údaje
Zimní vytápění|Winter heating|Winterheizung|Ogrzewanie zimowe|Zimné kúrenie
Přechodné období|Mild weather|Übergangszeit|Okres przejściowy|Prechodné obdobie
Výpadek brány|Gateway outage|Gateway-Ausfall|Awaria bramy|Výpadok brány
Odběr teplé vody|Hot water draw|Warmwasserentnahme|Pobór ciepłej wody|Odber teplej vody
Ohřev teplé vody|Water heating|Warmwasserbereitung|Podgrzewanie ciepłej wody|Ohrev teplej vody
Zavřít|Close|Schließen|Zamknij|Zatvoriť
Rozsah|Range|Zeitraum|Zakres|Rozsah
6 hodin|6 hours|6 Stunden|6 godzin|6 hodín
24 hodin|24 hours|24 Stunden|24 godziny|24 hodín
3 dny|3 days|3 Tage|3 dni|3 dni
Otevřít detail entity|Open entity details|Entitätsdetails öffnen|Otwórz szczegóły encji|Otvoriť detail entity
Otevřít přehled|Open overview|Übersicht öffnen|Otwórz przegląd|Otvoriť prehľad
Načítám schéma…|Loading diagram…|Schema wird geladen…|Ładowanie schematu…|Načítavam schému…
Schéma se nepodařilo načíst.|Failed to load the diagram.|Schema konnte nicht geladen werden.|Nie udało się wczytać schematu.|Schému sa nepodarilo načítať.
Uložené schéma se nepodařilo načíst. Je zobrazená výchozí sestava.|Failed to load the saved diagram. The default layout is shown.|Das gespeicherte Schema konnte nicht geladen werden. Das Standardschema wird angezeigt.|Nie udało się wczytać zapisanego schematu. Wyświetlono układ domyślny.|Uloženú schému sa nepodarilo načítať. Zobrazuje sa predvolená zostava.
Máš neuložené změny ve schématu nebo v nastavení.|The diagram or settings have unsaved changes.|Das Schema oder die Einstellungen enthalten ungespeicherte Änderungen.|Schemat lub ustawienia zawierają niezapisane zmiany.|V schéme alebo nastaveniach máš neuložené zmeny.
Ukládám schéma a nastavení…|Saving diagram and settings…|Schema und Einstellungen werden gespeichert…|Zapisywanie schematu i ustawień…|Ukladám schému a nastavenia…
Schéma a nastavení uloženy.|Diagram and settings saved.|Schema und Einstellungen gespeichert.|Zapisano schemat i ustawienia.|Schéma a nastavenia boli uložené.
Uloženo. Novější rozpracované změny ještě čekají.|Saved. Newer edits are still pending.|Gespeichert. Neuere Änderungen stehen noch aus.|Zapisano. Nowsze zmiany nadal czekają na zapis.|Uložené. Novšie rozpracované zmeny ešte čakajú.
Schéma mezitím změnil jiný uživatel. Exportuj své změny a pak obnov stránku.|Another user changed the diagram. Export your edits and reload the page.|Ein anderer Nutzer hat das Schema geändert. Exportiere deine Änderungen und lade die Seite neu.|Inny użytkownik zmienił schemat. Wyeksportuj zmiany i odśwież stronę.|Schému medzičasom zmenil iný používateľ. Exportuj svoje zmeny a načítaj stránku znova.
Uložení selhalo. Zkontroluj formát entit a údaje ve schématu.|Saving failed. Check entity IDs and diagram data.|Speichern fehlgeschlagen. Prüfe Entitäts-IDs und Schemadaten.|Zapisywanie nie powiodło się. Sprawdź identyfikatory encji i dane schematu.|Uloženie zlyhalo. Skontroluj identifikátory entít a údaje v schéme.
Načítám historii…|Loading history…|Verlauf wird geladen…|Ładowanie historii…|Načítavam históriu…
Historii se nepodařilo načíst z Home Assistantu.|Failed to load history from Home Assistant.|Der Verlauf konnte nicht aus Home Assistant geladen werden.|Nie udało się wczytać historii z Home Assistanta.|Históriu sa nepodarilo načítať z Home Assistanta.
V historii Home Assistantu nejsou za toto období dostupné žádné hodnoty.|No values are available in Home Assistant history for this period.|Für diesen Zeitraum sind im Home-Assistant-Verlauf keine Werte verfügbar.|W historii Home Assistanta nie ma wartości z tego okresu.|V histórii Home Assistanta nie sú za toto obdobie dostupné žiadne hodnoty.
V tomto čase chybí hodnota.|No value at this time.|Für diesen Zeitpunkt fehlt ein Wert.|Brak wartości w tym czasie.|V tomto čase chýba hodnota.
Přehrávání historie · zobrazen je vybraný čas.|History playback · showing the selected time.|Verlaufswiedergabe · ausgewählter Zeitpunkt.|Odtwarzanie historii · wyświetlono wybrany czas.|Prehrávanie histórie · zobrazuje sa vybraný čas.
Graf hodnot za posledních|Chart for the last|Diagramm für die letzten|Wykres z ostatnich|Graf hodnôt za posledných
Průběh stavu za|State history over|Statusverlauf über|Historia stanu z|Priebeh stavu za
hodin|hours|Stunden|godzin|hodín
Za|Over|Über|Z|Za
nalezených hodnot je dostupných.|discovered values are available.|gefundenen Werte sind verfügbar.|wykrytych wartości jest dostępnych.|nájdených hodnôt je dostupných.
Hořák|Burner|Brenner|Palnik|Horák
Modulace hořáku|Burner modulation|Brennermodulation|Modulacja palnika|Modulácia horáka
Počet startů hořáku|Burner starts|Brennerstarts|Uruchomienia palnika|Počet štartov horáka
Doba chodu hořáku|Burner runtime|Brennerlaufzeit|Czas pracy palnika|Čas chodu horáka
Oběhové čerpadlo|Circulation pump|Umwälzpumpe|Pompa obiegowa|Obehové čerpadlo
Vytápění|Heating|Heizung|Ogrzewanie|Kúrenie
Výstup|Flow|Vorlauf|Zasilanie|Výstup
Zpátečka|Return|Rücklauf|Powrót|Spiatočka
Výstup a zpátečka|Flow and return|Vorlauf und Rücklauf|Zasilanie i powrót|Výstup a spiatočka
Topný okruh|Heating circuit|Heizkreis|Obieg grzewczy|Vykurovací okruh
Provoz kotle|Boiler operation|Kesselbetrieb|Praca kotła|Prevádzka kotla
Teplota výstupu|Flow temperature|Vorlauftemperatur|Temperatura zasilania|Teplota výstupu
Požadovaná teplota|Target temperature|Solltemperatur|Temperatura zadana|Požadovaná teplota
Teplota zpátečky|Return temperature|Rücklauftemperatur|Temperatura powrotu|Teplota spiatočky
Teplota kotle|Boiler temperature|Kesseltemperatur|Temperatura kotła|Teplota kotla
Teplota spalin|Flue gas temperature|Abgastemperatur|Temperatura spalin|Teplota spalín
Venkovní teplota|Outdoor temperature|Außentemperatur|Temperatura zewnętrzna|Vonkajšia teplota
Tlak topné vody|Heating water pressure|Heizwasserdruck|Ciśnienie wody grzewczej|Tlak vykurovacej vody
Tlak topného okruhu|Heating circuit pressure|Heizkreisdruck|Ciśnienie w obiegu grzewczym|Tlak vykurovacieho okruhu
Tlak vody|Water pressure|Wasserdruck|Ciśnienie wody|Tlak vody
Pohled stavu soustavy|System status view|Anlagenzustandsansicht|Widok stanu instalacji|Zobrazenie stavu sústavy
Teplá voda|Hot water|Warmwasser|Ciepła woda|Teplá voda
Teplota vody|Water temperature|Wassertemperatur|Temperatura wody|Teplota vody
Průtok teplé vody|Hot water flow rate|Warmwasserdurchfluss|Przepływ ciepłej wody|Prietok teplej vody
Provozní kód|Operating code|Betriebscode|Kod pracy|Prevádzkový kód
Poslední chybový kód|Last error code|Letzter Fehlercode|Ostatni kod błędu|Posledný chybový kód
Diagnostika|Diagnostics|Diagnose|Diagnostyka|Diagnostika
Zapnuto|On|Ein|Włączone|Zapnuté
Vypnuto|Off|Aus|Wyłączone|Vypnuté
Klíčové hodnoty|Key readings|Wichtige Messwerte|Kluczowe odczyty|Kľúčové hodnoty
Režim|Mode|Modus|Tryb|Režim
Venku|Outside|Außen|Na zewnątrz|Vonku
Tlak okruhu|Circuit pressure|Kreisdruck|Ciśnienie obiegu|Tlak okruhu
Modulace|Modulation|Modulation|Modulacja|Modulácia
Stavový kód|Status code|Statuscode|Kod stanu|Stavový kód
Tok tepla|Heat flow|Wärmefluss|Przepływ ciepła|Tok tepla
Hydraulický okruh|Hydraulic circuit|Hydraulikkreis|Obieg hydrauliczny|Hydraulický okruh
Stav soustavy a teploty potrubí|System status and pipe temperatures|Anlagenzustand und Rohrtemperaturen|Stan instalacji i temperatury rur|Stav sústavy a teploty potrubia
Stav soustavy|System status|Anlagenzustand|Stan instalacji|Stav sústavy
Vysvětlení a události|Explanations and events|Erklärungen und Ereignisse|Objaśnienia i zdarzenia|Vysvetlenia a udalosti
Vysvětlení|Explanations|Erklärungen|Objaśnienia|Vysvetlenia
Události|Events|Ereignisse|Zdarzenia|Udalosti
Událost|Event|Ereignis|Zdarzenie|Udalosť
Všechny hodnoty kotle|All boiler readings|Alle Kesselwerte|Wszystkie odczyty kotła|Všetky hodnoty kotla
Přenos tepla probíhá|Transferring heat|Wärmeübertragung aktiv|Przekazywanie ciepła|Prebieha prenos tepla
Průtok|Flow rate|Durchfluss|Przepływ|Prietok
Čeká na hodnoty|Waiting for readings|Wartet auf Messwerte|Oczekiwanie na odczyty|Čaká na hodnoty
Čeká na údaje o okruhu|Waiting for circuit data|Wartet auf Kreisdaten|Oczekiwanie na dane obiegu|Čaká na údaje o okruhu
Bez údajů|No data|Keine Daten|Brak danych|Bez údajov
Bez údajů o provozu|No operating data|Keine Betriebsdaten|Brak danych o pracy|Bez údajov o prevádzke
Záznamy nejsou dostupné|Records unavailable|Aufzeichnungen nicht verfügbar|Zapisy niedostępne|Záznamy nie sú dostupné
Zatím bez událostí|No events yet|Noch keine Ereignisse|Brak zdarzeń|Zatiaľ bez udalostí
Zkus načíst entity znovu po připojení k Home Assistantu.|Try reloading entities after connecting to Home Assistant.|Lade die Entitäten nach dem Verbinden mit Home Assistant erneut.|Wczytaj encje ponownie po połączeniu z Home Assistantem.|Po pripojení k Home Assistantu skús načítať entity znova.
Změny režimu se zobrazí po prvních událostech kotle.|Mode changes appear after the first boiler events.|Moduswechsel erscheinen nach den ersten Kesselereignissen.|Zmiany trybu pojawią się po pierwszych zdarzeniach kotła.|Zmeny režimu sa zobrazia po prvých udalostiach kotla.
Až EMS-ESP pošle hodnoty do Home Assistantu, tady uvidíš aktuální provoz kotle.|The boiler status will appear here once EMS-ESP sends readings to Home Assistant.|Sobald EMS-ESP Werte an Home Assistant sendet, erscheint hier der Kesselstatus.|Stan kotła pojawi się tutaj, gdy EMS-ESP prześle odczyty do Home Assistanta.|Keď EMS-ESP odošle hodnoty do Home Assistanta, zobrazí sa tu aktuálna prevádzka kotla.
EMS-ESP potvrzuje aktivní topný okruh. Světlé značky v potrubí ukazují, kde je hlášen oběh.|EMS-ESP reports an active heating circuit. Bright marks indicate reported circulation.|EMS-ESP meldet einen aktiven Heizkreis. Helle Markierungen zeigen die gemeldete Zirkulation.|EMS-ESP zgłasza aktywny obieg grzewczy. Jasne znaczniki pokazują zgłaszane krążenie wody.|EMS-ESP hlási aktívny vykurovací okruh. Svetlé značky ukazujú hlásený obeh vody.
Hořák je v provozu, údaj o aktivním okruhu není k dispozici.|The burner is running, but the active circuit is unknown.|Der Brenner läuft, der aktive Kreis ist nicht bekannt.|Palnik pracuje, ale aktywny obieg jest nieznany.|Horák je v prevádzke, aktívny okruh nie je známy.
K určení aktivního okruhu chybí stav některých entit.|Some entity states needed to identify the active circuit are missing.|Einige Entitätszustände zur Ermittlung des aktiven Kreises fehlen.|Brakuje stanów encji potrzebnych do ustalenia aktywnego obiegu.|Chýba stav niektorých entít potrebných na určenie aktívneho okruhu.
Kotel hlásí přípravu teplé vody.|The boiler reports hot water heating.|Der Kessel meldet Warmwasserbereitung.|Kocioł zgłasza podgrzewanie ciepłej wody.|Kotol hlási prípravu teplej vody.
Řídicí jednotka hlásí klid vytápění a ohřevu vody.|The controller reports heating and hot water are idle.|Der Regler meldet, dass Heizung und Warmwasserbereitung ruhen.|Sterownik zgłasza brak ogrzewania i podgrzewania wody.|Riadiaca jednotka hlási nečinné kúrenie aj ohrev vody.
Aktuální údaj z kotle|Current boiler reading|Aktueller Kesselwert|Bieżący odczyt kotła|Aktuálny údaj z kotla
Naměřená teplota|Measured temperature|Gemessene Temperatur|Zmierzona temperatura|Nameraná teplota
rozdíl|difference|Differenz|różnica|rozdiel
Plynový kotel|Gas boiler|Gaskessel|Kocioł gazowy|Plynový kotol
Elektrický kotel|Electric boiler|Elektrokessel|Kocioł elektryczny|Elektrický kotol
Kotel na tuhá paliva|Solid-fuel boiler|Festbrennstoffkessel|Kocioł na paliwo stałe|Kotol na tuhé palivo
Peletový kotel s podavačem|Pellet boiler with feeder|Pelletkessel mit Förderschnecke|Kocioł na pellet z podajnikiem|Peletový kotol s podávačom
TČ – venkovní jednotka|Heat pump – outdoor unit|Wärmepumpe – Außeneinheit|Pompa ciepła – jednostka zewnętrzna|TČ – vonkajšia jednotka
TČ – vnitřní jednotka|Heat pump – indoor unit|Wärmepumpe – Inneneinheit|Pompa ciepła – jednostka wewnętrzna|TČ – vnútorná jednotka
Tepelné čerpadlo – obě jednotky|Heat pump – both units|Wärmepumpe – beide Einheiten|Pompa ciepła – obie jednostki|Tepelné čerpadlo – obe jednotky
Tepelné čerpadlo|Heat pump|Wärmepumpe|Pompa ciepła|Tepelné čerpadlo
Venkovní jednotka s ventilátorem a dvěma spodními hrdly pro propojení s vnitřní jednotkou.|Outdoor unit with a fan and two bottom connections to the indoor unit.|Außeneinheit mit Ventilator und zwei unteren Anschlüssen zur Inneneinheit.|Jednostka zewnętrzna z wentylatorem i dwoma dolnymi przyłączami do jednostki wewnętrznej.|Vonkajšia jednotka s ventilátorom a dvomi spodnými prípojkami na prepojenie s vnútornou jednotkou.
Vnitřní jednotka s výměníkem, hrdly propojení a výstupem a zpátečkou topné vody dole.|Indoor unit with a heat exchanger, unit connections, and bottom heating flow and return ports.|Inneneinheit mit Wärmetauscher, Verbindungsanschlüssen sowie Vorlauf und Rücklauf unten.|Jednostka wewnętrzna z wymiennikiem, przyłączami połączenia oraz dolnym zasilaniem i powrotem.|Vnútorná jednotka s výmenníkom, prípojkami prepojenia a výstupom a spiatočkou vykurovacej vody dole.
Schematický řez s hořákem, výměníkem a vnitřními rozvody. Výkon je modulace hořáku v procentech.|Cutaway with burner, heat exchanger and internal pipes. Output is burner modulation in percent.|Schnittbild mit Brenner, Wärmetauscher und Innenleitungen. Die Leistung ist die Brennermodulation in Prozent.|Przekrój z palnikiem, wymiennikiem i przewodami. Moc przedstawia modulację palnika w procentach.|Schematický rez s horákom, výmenníkom a vnútornými rozvodmi. Výkon je modulácia horáka v percentách.
Elektrický ohřev topné vody s výstupem a zpátečkou dole.|Electric heating with bottom flow and return connections.|Elektrische Heizung mit Vorlauf und Rücklauf unten.|Ogrzewanie elektryczne z dolnymi przyłączami zasilania i powrotu.|Elektrický ohrev vykurovacej vody s výstupom a spiatočkou dole.
Spalovací komora na tuhá paliva s výstupem a zpátečkou topné vody dole.|Solid-fuel combustion chamber with bottom flow and return connections.|Festbrennstoff-Feuerraum mit Vorlauf und Rücklauf unten.|Komora spalania paliwa stałego z dolnym zasilaniem i powrotem.|Spaľovacia komora na tuhé palivá s výstupom a spiatočkou vykurovacej vody dole.
Zásobník pelet a podavač paliva se spodními hrdly topného okruhu.|Pellet hopper and fuel feeder with bottom heating circuit connections.|Pelletbehälter und Brennstoffförderer mit unteren Heizkreisanschlüssen.|Zasobnik pelletu i podajnik paliwa z dolnymi przyłączami obiegu grzewczego.|Zásobník peliet a podávač paliva so spodnými prípojkami vykurovacieho okruhu.
Bojler – teplovodní|Water heater – indirect|Speicher – Heizwasser|Zasobnik – z wężownicą wodną|Bojler – teplovodný
Bojler – elektrický|Water heater – electric|Speicher – elektrisch|Zasobnik – elektryczny|Bojler – elektrický
Bojler – kombinovaný|Water heater – dual coil|Speicher – kombiniert|Zasobnik – kombinowany|Bojler – kombinovaný
Zásobník TUV|Hot water cylinder|Warmwasserspeicher|Zasobnik CWU|Zásobník TÚV
Elektrický bojler|Electric water heater|Elektrischer Warmwasserspeicher|Elektryczny zasobnik CWU|Elektrický bojler
Kombinovaný bojler|Dual-coil water heater|Kombispeicher|Kombinowany zasobnik CWU|Kombinovaný bojler
Elektrická spirála|Electric heating element|Elektrischer Heizstab|Grzałka elektryczna|Elektrická špirála
Teplovodní spirála|Water-heating coil|Heizwasserwendel|Wężownica wodna|Teplovodná špirála
Teplovodní i elektrická spirála|Water coil and electric element|Heizwasserwendel und Heizstab|Wężownica wodna i grzałka|Teplovodná aj elektrická špirála
Bojler ohřívá vodu elektrickou nebo teplovodní spirálou.|Water is heated by an electric element or a water coil.|Das Wasser wird über einen Heizstab oder eine Heizwasserwendel erwärmt.|Wodę ogrzewa grzałka elektryczna albo wężownica.|Vodu ohrieva elektrická alebo teplovodná špirála.
Vodu v bojleru ohřívá elektrická spirála.|An electric element heats water in the cylinder.|Ein Heizstab erwärmt das Wasser im Speicher.|Grzałka elektryczna ogrzewa wodę w zasobniku.|Vodu v bojleri ohrieva elektrická špirála.
Topná voda proudí spirálou a předává teplo vodě v bojleru.|Heating water flows through the coil and warms the water in the cylinder.|Heizwasser strömt durch die Wendel und erwärmt das Wasser im Speicher.|Woda grzewcza przepływa przez wężownicę i ogrzewa wodę w zasobniku.|Vykurovacia voda prúdi špirálou a odovzdáva teplo vode v bojleri.
Topí|Heating|Heizt|Grzeje|Kúri
Netopí|Not heating|Heizt nicht|Nie grzeje|Nekúri
Ohřev —|Heating —|Heizung —|Podgrzewanie —|Ohrev —
Příkon|Power|Leistung|Pobór mocy|Príkon
Dnes|Today|Heute|Dzisiaj|Dnes
Stav elektrického ohřevu|Electric heating state|Status der Elektroheizung|Stan grzania elektrycznego|Stav elektrického ohrevu
Stav teplovodního ohřevu|Water coil heating state|Status der Heizwasserwendel|Stan grzania wężownicą|Stav teplovodného ohrevu
Stav provozu|Running state|Betriebszustand|Stan pracy|Stav prevádzky
Příkon elektrické spirály (W)|Electric element power (W)|Leistung des Heizstabs (W)|Moc grzałki (W)|Príkon elektrickej špirály (W)
Energie dnes (denní čítač)|Energy today (daily meter)|Energie heute (Tageszähler)|Energia dziś (licznik dzienny)|Energia dnes (denný počítadlo)
Před změnou na elektrický bojler odpoj potrubí teplovodní spirály.|Disconnect the coil pipes before switching to an electric water heater.|Trenne die Wendelleitungen, bevor du auf einen elektrischen Speicher wechselst.|Odłącz rury wężownicy przed przełączeniem na zasobnik elektryczny.|Pred zmenou na elektrický bojler odpoj potrubie teplovodnej špirály.
Radiátor|Radiator|Heizkörper|Grzejnik|Radiátor
Podlahové topení|Underfloor heating|Fußbodenheizung|Ogrzewanie podłogowe|Podlahové kúrenie
Čerpadlo|Pump|Pumpe|Pompa|Čerpadlo
Směšovací ventil|Mixing valve|Mischventil|Zawór mieszający|Zmiešavací ventil
Studená voda|Cold water|Kaltwasser|Zimna woda|Studená voda
Filtr|Filter|Filter|Filtr|Filter
Expanzní nádoba|Expansion vessel|Ausdehnungsgefäß|Naczynie wzbiorcze|Expanzná nádoba
Rozbočení|Junction|Abzweig|Rozgałęzienie|Rozbočenie
Měřená hodnota|Reading|Messwert|Wartość pomiaru|Meraná hodnota
Vodoměr|Water meter|Wasserzähler|Wodomierz|Vodomer
Plynoměr|Gas meter|Gaszähler|Gazomierz|Plynomer
Uzávěr|Shut-off valve|Absperrventil|Zawór odcinający|Uzáver
Otevřeno|Open|Offen|Otwarte|Otvorené
Zavřeno|Closed|Geschlossen|Zamknięte|Zatvorené
Popisek|Label|Beschriftung|Etykieta|Popis
Kouřovod|Flue|Abgasleitung|Przewód spalinowy|Dymovod
Spaliny|Flue gas|Abgas|Spaliny|Spaliny
Kotel|Boiler|Kessel|Kocioł|Kotol
Plyn|Gas|Gas|Gaz|Plyn
Odvod spalin|Flue gas duct|Abgasführung|Odprowadzenie spalin|Odvod spalín
Propojení jednotek TČ|Heat pump unit link|Wärmepumpen-Verbindung|Połączenie jednostek pompy ciepła|Prepojenie jednotiek TČ
Propojení jednotek 1|Unit connection 1|Geräteverbindung 1|Połączenie jednostek 1|Prepojenie jednotiek 1
Propojení jednotek 2|Unit connection 2|Geräteverbindung 2|Połączenie jednostek 2|Prepojenie jednotiek 2
Předává teplo z topné vody do místnosti.|Transfers heat from the heating water to the room.|Gibt Wärme vom Heizwasser an den Raum ab.|Przekazuje ciepło z wody grzewczej do pomieszczenia.|Odovzdáva teplo z vykurovacej vody do miestnosti.
Topný okruh předává teplo velkou plochou podlahy.|The circuit transfers heat through the floor surface.|Der Kreis gibt Wärme über die Bodenfläche ab.|Obieg przekazuje ciepło przez powierzchnię podłogi.|Vykurovací okruh odovzdáva teplo cez plochu podlahy.
Zajišťuje oběh v připojeném okruhu.|Circulates water in the connected circuit.|Sorgt für den Umlauf im angeschlossenen Kreis.|Zapewnia obieg wody w podłączonym obiegu.|Zabezpečuje obeh v pripojenom okruhu.
Míchá vodu z výstupu a zpátečky.|Mixes flow and return water.|Mischt Vorlauf- und Rücklaufwasser.|Miesza wodę z zasilania i powrotu.|Mieša vodu z výstupu a spiatočky.
Průtok vyjadřuje odběr vody, pokud ho měří kotel.|The flow rate shows water use when measured by the boiler.|Der Durchfluss zeigt die Wasserentnahme, falls der Kessel sie misst.|Przepływ pokazuje pobór wody, jeśli kocioł go mierzy.|Prietok vyjadruje odber vody, ak ho meria kotol.
Vstup studené vody pro přípravu teplé vody.|Cold water inlet for hot water production.|Kaltwasserzulauf für die Warmwasserbereitung.|Dopływ zimnej wody do przygotowania ciepłej wody.|Vstup studenej vody na prípravu teplej vody.
Zachycuje nečistoty z topného okruhu.|Traps debris in the heating circuit.|Filtert Schmutz aus dem Heizkreis.|Zatrzymuje zanieczyszczenia z obiegu grzewczego.|Zachytáva nečistoty z vykurovacieho okruhu.
Vyrovnává změny objemu vody v topném okruhu.|Compensates for volume changes in the heating circuit.|Gleicht Volumenänderungen des Heizwassers aus.|Kompensuje zmiany objętości wody w obiegu.|Vyrovnáva zmeny objemu vody vo vykurovacom okruhu.
Spojuje nebo rozděluje trasy potrubí.|Joins or splits pipe runs.|Verbindet oder verzweigt Leitungen.|Łączy lub rozdziela przebiegi rur.|Spája alebo rozdeľuje trasy potrubia.
Zobrazuje hodnotu přiřazené entity.|Shows the assigned entity’s reading.|Zeigt den Wert der zugeordneten Entität.|Pokazuje wartość wybranej encji.|Zobrazuje hodnotu priradenej entity.
Zobrazuje stav počítadla nebo průtok ze zvolené entity vody.|Shows the meter total or flow rate from the selected water entity.|Zeigt Zählerstand oder Durchfluss der ausgewählten Wasserentität.|Pokazuje stan licznika lub przepływ z wybranej encji wody.|Zobrazuje stav počítadla alebo prietok zo zvolenej entity vody.
Zobrazuje stav počítadla nebo průtok. Bez vlastní entity použije plynoměr nastavený v provozním přehledu.|Shows the meter total or flow rate. Defaults to the gas meter set in Operation.|Zeigt Zählerstand oder Durchfluss. Standardmäßig wird der im Betrieb konfigurierte Gaszähler verwendet.|Pokazuje stan licznika lub przepływ. Domyślnie używa gazomierza ustawionego w widoku pracy.|Zobrazuje stav počítadla alebo prietok. Predvolene použije plynomer z prevádzkového prehľadu.
Značka uzávěru. Přiřazená entita může zobrazit jeho stav.|Shut-off symbol. An assigned entity can show its state.|Absperrsymbol. Eine zugeordnete Entität kann den Zustand anzeigen.|Symbol zaworu. Przypisana encja może pokazywać jego stan.|Značka uzáveru. Priradená entita môže zobrazovať jeho stav.
Označuje část schématu.|Labels part of the diagram.|Beschriftet einen Teil des Schemas.|Opisuje część schematu.|Označuje časť schémy.
Odvádí spaliny z kotle. Animace odpovídá stavu hořáku a teplota se zobrazuje, pokud ji EMS-ESP poskytuje.|Carries flue gas away from the boiler. Animation follows the burner state and temperature appears when EMS-ESP provides it.|Leitet Abgase aus dem Kessel. Die Animation folgt dem Brennerstatus; die Temperatur erscheint, wenn EMS-ESP sie liefert.|Odprowadza spaliny z kotła. Animacja odzwierciedla stan palnika, a temperatura jest widoczna, gdy udostępnia ją EMS-ESP.|Odvádza spaliny z kotla. Animácia sleduje stav horáka a teplota sa zobrazí, ak ju poskytuje EMS-ESP.
Nahoře|Top|Oben|Góra|Hore
Vpravo|Right|Rechts|Prawo|Vpravo
Dole|Bottom|Unten|Dół|Dole
Vlevo|Left|Links|Lewo|Vľavo
Dole vlevo|Bottom left|Unten links|Dół po lewej|Dole vľavo
Dole vpravo|Bottom right|Unten rechts|Dół po prawej|Dole vpravo
Dole uprostřed|Bottom centre|Unten mittig|Dół pośrodku|Dole uprostred
Vlevo nahoře|Top left|Oben links|Góra po lewej|Vľavo hore
Vpravo nahoře|Top right|Oben rechts|Góra po prawej|Vpravo hore
Vlevo dole|Bottom left|Unten links|Dół po lewej|Vľavo dole
Vpravo dole|Bottom right|Unten rechts|Dół po prawej|Vpravo dole
Výstup topení|Heating flow|Heizungsvorlauf|Zasilanie ogrzewania|Výstup kúrenia
Zpátečka topení|Heating return|Heizungsrücklauf|Powrót ogrzewania|Spiatočka kúrenia
Vstup spirály|Coil inlet|Wendeleinlass|Wlot wężownicy|Vstup špirály
Vstup topné vody do spirály|Heating-water coil inlet|Heizwasserzulauf der Wendel|Wlot wody grzewczej do wężownicy|Vstup vykurovacej vody do špirály
Zpátečka ze spirály|Coil return|Wendelrücklauf|Powrót z wężownicy|Spiatočka zo špirály
Výstup teplé vody|Hot water outlet|Warmwasserauslauf|Wylot ciepłej wody|Výstup teplej vody
Vstup studené vody|Cold water inlet|Kaltwasserzulauf|Wlot zimnej wody|Vstup studenej vody
Přívod teplé vody|Hot water supply|Warmwasserzulauf|Dopływ ciepłej wody|Prívod teplej vody
Přívod plynu|Gas supply|Gaszufuhr|Dopływ gazu|Prívod plynu
Vstup plynu|Gas inlet|Gaseinlass|Wlot gazu|Vstup plynu
Výstup plynu|Gas outlet|Gasauslass|Wylot gazu|Výstup plynu
Vstup vody|Water inlet|Wassereinlass|Wlot wody|Vstup vody
Výstup vody|Water outlet|Wasserauslass|Wylot wody|Výstup vody
Vstup spalin|Flue gas inlet|Abgaseinlass|Wlot spalin|Vstup spalín
Studená voda / výstup k bojleru|Cold water / flow to cylinder|Kaltwasser / Vorlauf zum Speicher|Zimna woda / zasilanie zasobnika|Studená voda / výstup k bojleru
Teplá voda / zpátečka bojleru|Hot water / cylinder return|Warmwasser / Rücklauf vom Speicher|Ciepła woda / powrót z zasobnika|Teplá voda / spiatočka bojlera
Vstup čerpadla|Pump inlet|Pumpeneinlass|Wlot pompy|Vstup čerpadla
Výstup čerpadla|Pump outlet|Pumpenauslass|Wylot pompy|Výstup čerpadla
Vstup filtru|Filter inlet|Filtereinlass|Wlot filtra|Vstup filtra
Výstup filtru|Filter outlet|Filterauslass|Wylot filtra|Výstup filtra
Výstup do podlahy|Underfloor flow|Vorlauf Fußbodenheizung|Zasilanie podłogówki|Výstup do podlahy
Zpátečka podlahy|Underfloor return|Rücklauf Fußbodenheizung|Powrót podłogówki|Spiatočka podlahy
Vývod nahoru|Upward outlet|Abgang nach oben|Wylot do góry|Vývod hore
Vývod vpravo|Right outlet|Rechter Abgang|Wylot w prawo|Vývod vpravo
Vstup topení|Heating inlet|Heizungseinlass|Wlot ogrzewania|Vstup kúrenia
Smíšený výstup|Mixed outlet|Gemischter Auslass|Wylot zmieszanej wody|Zmiešaný výstup
Vstup zpátečky|Return inlet|Rücklaufeinlass|Wlot powrotu|Vstup spiatočky
Připojení k okruhu|Circuit connection|Kreisanschluss|Przyłącze do obiegu|Pripojenie k okruhu
Horní větev|Upper branch|Oberer Abzweig|Górna gałąź|Horná vetva
Pravá větev|Right branch|Rechter Abzweig|Prawa gałąź|Pravá vetva
Dolní větev|Lower branch|Unterer Abzweig|Dolna gałąź|Dolná vetva
Levá větev|Left branch|Linker Abzweig|Lewa gałąź|Ľavá vetva
Vstup měřidla|Meter inlet|Zählereinlass|Wlot miernika|Vstup meradla
Výstup měřidla|Meter outlet|Zählerauslass|Wylot miernika|Výstup meradla
Vstup uzávěru|Valve inlet|Ventileinlass|Wlot zaworu|Vstup uzáveru
Výstup uzávěru|Valve outlet|Ventilauslass|Wylot zaworu|Výstup uzáveru
Dokončit úpravy|Finish editing|Bearbeitung beenden|Zakończ edycję|Dokončiť úpravy
Upravit schéma|Edit diagram|Schema bearbeiten|Edytuj schemat|Upraviť schému
Nastavení editoru|Editor settings|Editor-Einstellungen|Ustawienia edytora|Nastavenia editora
Plátno schématu|Diagram canvas|Schemafläche|Obszar schematu|Plátno schémy
Hydraulické schéma plynového kotle|Heating hydraulic diagram|Hydraulisches Heizungsschema|Schemat hydrauliczny ogrzewania|Hydraulická schéma kúrenia
Oddálit schéma|Zoom out|Schema verkleinern|Pomniejsz schemat|Oddialiť schému
Přiblížit schéma|Zoom in|Schema vergrößern|Powiększ schemat|Priblížiť schému
Přizpůsobit|Fit to width|An Breite anpassen|Dopasuj do szerokości|Prispôsobiť
Přepnout náhled mezi plochým a plastickým stylem|Switch between flat and 2.5D views|Zwischen flacher und 2,5D-Ansicht wechseln|Przełącz widok płaski i 2,5D|Prepnúť medzi plochým a 2,5D zobrazením
Export JSON|Export JSON|JSON exportieren|Eksportuj JSON|Export JSON
Import JSON|Import JSON|JSON importieren|Importuj JSON|Import JSON
Uložit na server|Save to server|Auf dem Server speichern|Zapisz na serwerze|Uložiť na server
Přidat prvek|Add component|Bauteil hinzufügen|Dodaj element|Pridať prvok
Vyber prvek…|Choose a component…|Bauteil auswählen…|Wybierz element…|Vyber prvok…
Přidat potrubí|Add pipe|Rohr hinzufügen|Dodaj rurę|Pridať potrubie
Vyber potrubí…|Choose a pipe type…|Rohrtyp auswählen…|Wybierz typ rury…|Vyber typ potrubia…
Klikni na tečku výchozího a cílového hrdla.|Click the source and destination port dots.|Klicke auf die Punkte des Start- und Zielanschlusses.|Kliknij punkty przyłącza początkowego i docelowego.|Klikni na bodku východiskovej a cieľovej prípojky.
Vyber cílové hrdlo.|Choose the destination port.|Zielanschluss auswählen.|Wybierz przyłącze docelowe.|Vyber cieľovú prípojku.
Potrubí přidáno. Připojovací strany a animaci můžeš upravit.|Pipe added. Its connections and animation can be edited.|Rohr hinzugefügt. Anschlüsse und Animation können bearbeitet werden.|Dodano rurę. Możesz edytować jej przyłącza i animację.|Potrubie bolo pridané. Prípojky a animáciu môžeš upraviť.
Pro obě jednotky a jejich propojení už v tomto schématu není místo.|This diagram has no room for both units and their connections.|Im Schema ist kein Platz mehr für beide Einheiten und ihre Verbindungen.|Na schemacie zabrakło miejsca na obie jednostki i ich połączenie.|V schéme už nie je miesto pre obe jednotky a ich prepojenie.
Zpět|Undo|Rückgängig|Cofnij|Späť
Znovu|Redo|Wiederholen|Ponów|Znova
Průvodce|Layout wizard|Schema-Assistent|Kreator układu|Sprievodca
Vyber sestavu…|Choose a layout…|Anlage auswählen…|Wybierz układ…|Vyber zostavu…
Kombi kotel s průtokovým ohřevem|Combi boiler with instantaneous water heating|Kombikessel mit Durchlauferwärmung|Kocioł dwufunkcyjny z podgrzewaniem przepływowym|Kombi kotol s prietokovým ohrevom
Kotel jen pro vytápění|Heating-only boiler|Kessel nur für Heizung|Kocioł tylko do ogrzewania|Kotol iba na kúrenie
Kotel s teplovodním zásobníkem|Boiler with indirect water heater|Kessel mit Heizwasserspeicher|Kocioł z zasobnikiem pośrednim|Kotol s teplovodným zásobníkom
Kotel a elektrický bojler|Boiler and electric water heater|Kessel und Elektrospeicher|Kocioł i zasobnik elektryczny|Kotol a elektrický bojler
Kotel a kombinovaný bojler|Boiler and dual-coil water heater|Kessel und Kombispeicher|Kocioł i zasobnik kombinowany|Kotol a kombinovaný bojler
Podlahové vytápění se směšováním|Underfloor heating with mixing|Fußbodenheizung mit Mischer|Ogrzewanie podłogowe z mieszaczem|Podlahové kúrenie so zmiešavaním
Nahradit nakreslené prvky a potrubí zvolenou sestavou?|Replace the components and pipes with the chosen layout?|Bauteile und Rohre durch die ausgewählte Anlage ersetzen?|Zastąpić elementy i rury wybranym układem?|Nahradiť prvky a potrubia vybranou zostavou?
Velikost mřížky|Grid size|Rastergröße|Rozmiar siatki|Veľkosť mriežky
Přichytávání zapnuto|Snap to grid on|Einrasten am Raster ein|Przyciąganie do siatki włączone|Prichytávanie k mriežke zapnuté
Přichytávání vypnuto|Snap to grid off|Einrasten am Raster aus|Przyciąganie do siatki wyłączone|Prichytávanie k mriežke vypnuté
Přichytávat k prvkům|Snap to components|An Bauteilen einrasten|Przyciągaj do elementów|Prichytávať k prvkom
Skrýt mřížku|Hide grid|Raster ausblenden|Ukryj siatkę|Skryť mriežku
Zobrazit mřížku|Show grid|Raster einblenden|Pokaż siatkę|Zobraziť mriežku
Skrýt podlaží|Hide floors|Geschosse ausblenden|Ukryj kondygnacje|Skryť podlažia
Zobrazit podlaží|Show floors|Geschosse einblenden|Pokaż kondygnacje|Zobraziť podlažia
Plochý styl|Flat view|Flache Ansicht|Widok płaski|Plochý štýl
Plastický styl|2.5D view|2,5D-Ansicht|Widok 2,5D|Plastický štýl
Obnovit ze zálohy|Restore backup|Sicherung wiederherstellen|Przywróć kopię zapasową|Obnoviť zo zálohy
Vyber datum…|Choose a date…|Datum auswählen…|Wybierz datę…|Vyber dátum…
TECHNICKÁ MÍSTNOST|UTILITY ROOM|TECHNIKRAUM|POMIESZCZENIE TECHNICZNE|TECHNICKÁ MIESTNOSŤ
VYTÁPĚNÉ PROSTORY|HEATED AREA|BEHEIZTE RÄUME|OGRZEWANE POMIESZCZENIA|VYKUROVANÉ PRIESTORY
PŘÍVOD A ODBĚR VODY|WATER SUPPLY AND DRAW|WASSERZULAUF UND ENTNAHME|DOPŁYW I POBÓR WODY|PRÍVOD A ODBER VODY
Místo|Space|Raum|Miejsce|Miesto
Ohyb potrubí|Pipe bend|Rohrbogen|Zagięcie rury|Ohyb potrubia
Posun přímého úseku potrubí|Move straight pipe section|Geraden Rohrabschnitt verschieben|Przesuń prosty odcinek rury|Posun rovného úseku potrubia
Přesun měřené hodnoty|Move reading label|Messwertbeschriftung verschieben|Przesuń etykietę pomiaru|Presun meranej hodnoty
Historie hodnoty|Reading history|Messwertverlauf|Historia wartości|História hodnoty
Veličina EMS-ESP nebo entity_id|EMS-ESP reading or entity ID|EMS-ESP-Messwert oder Entitäts-ID|Odczyt EMS-ESP lub identyfikator encji|Veličina EMS-ESP alebo identifikátor entity
Vyber údaj nebo zadej entity_id|Choose a reading or enter an entity ID|Messwert auswählen oder Entitäts-ID eingeben|Wybierz odczyt lub wpisz identyfikator encji|Vyber údaj alebo zadaj identifikátor entity
Velikost prvku|Component size|Bauteilgröße|Rozmiar elementu|Veľkosť prvku
Otočit o 90°|Rotate by 90°|Um 90° drehen|Obróć o 90°|Otočiť o 90°
Zrcadlit|Mirror|Spiegeln|Odbij lustrzanie|Zrkadliť
Odstranit prvek|Remove component|Bauteil entfernen|Usuń element|Odstrániť prvok
Ohřev bojleru|Water heater type|Speicherheizung|Typ ogrzewania zasobnika|Ohrev bojlera
Tloušťka trubky|Pipe thickness|Rohrstärke|Grubość rury|Hrúbka trubky
Hrdlo zdroje|Source port|Startanschluss|Przyłącze początkowe|Zdrojová prípojka
Hrdlo cíle|Destination port|Zielanschluss|Przyłącze docelowe|Cieľová prípojka
Podmínka animace|Animation condition|Animationsbedingung|Warunek animacji|Podmienka animácie
Teplota pro barvu|Temperature for colour|Temperatur für die Farbe|Temperatura do koloru|Teplota pre farbu
Přidat ohyb|Add bend|Bogen hinzufügen|Dodaj zagięcie|Pridať ohyb
Obnovit automatickou trasu|Restore automatic routing|Automatische Verlegung wiederherstellen|Przywróć trasę automatyczną|Obnoviť automatickú trasu
Odstranit potrubí|Remove pipe|Rohr entfernen|Usuń rurę|Odstrániť potrubie
Schéma načteno. Pro trvalé uložení použij Uložit na server.|Diagram loaded. Use Save to server to keep it.|Schema geladen. Mit „Auf dem Server speichern“ dauerhaft sichern.|Wczytano schemat. Zapisz go na serwerze, aby zachować zmiany.|Schéma načítaná. Pre trvalé uloženie zvoľ Uložiť na server.
Soubor obsahuje neplatné schéma.|The file contains an invalid diagram.|Die Datei enthält ein ungültiges Schema.|Plik zawiera nieprawidłowy schemat.|Súbor obsahuje neplatnú schému.
Co kotel právě dělá|What the boiler is doing|Was der Kessel gerade macht|Co robi kocioł|Čo kotol práve robí
Zdroj zobrazení|Data source|Datenquelle|Źródło danych|Zdroj zobrazenia
Čas přehrávání historie|History playback time|Zeitpunkt der Verlaufswiedergabe|Czas odtwarzania historii|Čas prehrávania histórie
Přehrát|Play|Abspielen|Odtwórz|Prehrať
Pozastavit|Pause|Anhalten|Wstrzymaj|Pozastaviť
Přehrávání historie|History playback|Verlaufswiedergabe|Odtwarzanie historii|Prehrávanie histórie
Načíst historii|Load history|Verlauf laden|Wczytaj historię|Načítať históriu
Zobrazit historii|Show history|Verlauf anzeigen|Pokaż historię|Zobraziť históriu
Zpět k živým hodnotám|Back to live values|Zurück zu Live-Werten|Wróć do danych na żywo|Späť k živým hodnotám
Topná křivka v provozu|Observed heating curve|Beobachtete Heizkurve|Obserwowana krzywa grzewcza|Pozorovaná vykurovacia krivka
Porovnání zaznamenané venkovní teploty, požadované teploty výstupu a volitelně referenční místnosti.|Compare recorded outdoor temperature, target flow temperature and optional reference room temperature.|Vergleiche aufgezeichnete Außentemperatur, Vorlauf-Solltemperatur und optional die Referenzraumtemperatur.|Porównaj zarejestrowaną temperaturę zewnętrzną, zadaną temperaturę zasilania i opcjonalnie temperaturę pomieszczenia wzorcowego.|Porovnanie zaznamenanej vonkajšej teploty, požadovanej teploty výstupu a voliteľne teploty referenčnej miestnosti.
Vyhodnotit posledních 7 dní|Analyse the last 7 days|Letzte 7 Tage auswerten|Analizuj ostatnie 7 dni|Vyhodnotiť posledných 7 dní
Kumulativní entita plynoměru|Cumulative gas meter entity|Kumulative Gaszähler-Entität|Encja gazomierza z wartością narastającą|Kumulatívna entita plynomera
Cena v Kč za jednotku plynoměru|Price in CZK per gas meter unit|Preis in CZK pro Gaszählereinheit|Cena w CZK za jednostkę gazomierza|Cena v Kč za jednotku plynomera
Teplota referenční místnosti|Reference room temperature|Referenzraumtemperatur|Temperatura pomieszczenia wzorcowego|Teplota referenčnej miestnosti
Dolní mez upozornění v bar|Low pressure alert limit (bar)|Untere Druckwarnschwelle (bar)|Dolny próg alarmu ciśnienia (bar)|Dolná hranica upozornenia v baroch
Horní mez upozornění v bar|High pressure alert limit (bar)|Obere Druckwarnschwelle (bar)|Górny próg alarmu ciśnienia (bar)|Horná hranica upozornenia v baroch
Uložit nastavení|Save settings|Einstellungen speichern|Zapisz ustawienia|Uložiť nastavenia
Spotřeba plynu a náklady|Gas usage and costs|Gasverbrauch und Kosten|Zużycie gazu i koszty|Spotreba plynu a náklady
Posledních 7 dní|Last 7 days|Letzte 7 Tage|Ostatnie 7 dni|Posledných 7 dní
Posledních 30 dní|Last 30 days|Letzte 30 Tage|Ostatnie 30 dni|Posledných 30 dní
Porovnat dvě období po 7 dnech|Compare two 7-day periods|Zwei 7-Tage-Zeiträume vergleichen|Porównaj dwa okresy 7-dniowe|Porovnať dve obdobia po 7 dňoch
Název úkolu|Task name|Aufgabenname|Nazwa zadania|Názov úlohy
Termín|Due date|Fälligkeit|Termin|Termín
Opakování ve dnech|Repeat interval in days|Wiederholung in Tagen|Okres powtarzania w dniach|Opakovanie v dňoch
Přidat a uložit|Add and save|Hinzufügen und speichern|Dodaj i zapisz|Pridať a uložiť
Údržba kotle|Boiler maintenance|Kesselwartung|Konserwacja kotła|Údržba kotla
Údržba k provedení|Maintenance due|Wartung fällig|Konserwacja do wykonania|Údržba na vykonanie
Hotovo|Done|Erledigt|Gotowe|Hotovo
Odstranit|Remove|Entfernen|Usuń|Odstrániť
Žádné úkoly. Přidej třeba termín odborné servisní prohlídky.|No tasks. Add a professional service appointment, for example.|Keine Aufgaben. Füge zum Beispiel einen Wartungstermin hinzu.|Brak zadań. Dodaj na przykład termin przeglądu serwisowego.|Žiadne úlohy. Pridaj napríklad termín odbornej servisnej prehliadky.
Provozní záznamy|Operation log|Betriebsprotokoll|Dziennik pracy|Prevádzkové záznamy
Načíst záznamy|Load records|Protokoll laden|Wczytaj zapisy|Načítať záznamy
Načítám provozní záznamy…|Loading operation log…|Betriebsprotokoll wird geladen…|Ładowanie dziennika pracy…|Načítavam prevádzkové záznamy…
Zatím není zaznamenána žádná událost.|No events have been recorded yet.|Bisher wurde kein Ereignis aufgezeichnet.|Nie zarejestrowano jeszcze żadnego zdarzenia.|Zatiaľ nebola zaznamenaná žiadna udalosť.
Provozní záznamy nejsou dostupné.|The operation log is unavailable.|Das Betriebsprotokoll ist nicht verfügbar.|Dziennik pracy jest niedostępny.|Prevádzkové záznamy nie sú dostupné.
Příprava teplé vody|Heating hot water|Warmwasserbereitung|Podgrzewanie ciepłej wody|Príprava teplej vody
Hořák v provozu|Burner running|Brenner in Betrieb|Palnik pracuje|Horák v prevádzke
Kotel je v klidu|Boiler idle|Kessel im Ruhezustand|Kocioł w stanie spoczynku|Kotol je v pokoji
V klidu|Idle|Ruhezustand|Spoczynek|V pokoji
rozdíl výstup a zpátečka|flow and return difference|Differenz zwischen Vorlauf und Rücklauf|różnica zasilania i powrotu|rozdiel výstupu a spiatočky
Zkontroluj dostupnost MQTT a brány EMS‑ESP.|Check whether MQTT and the EMS‑ESP gateway are reachable.|Prüfe, ob MQTT und das EMS‑ESP-Gateway erreichbar sind.|Sprawdź dostępność MQTT i bramy EMS‑ESP.|Skontroluj dostupnosť MQTT a brány EMS‑ESP.
Poslední zaznamenaný kód|Last recorded code|Zuletzt aufgezeichneter Code|Ostatni zarejestrowany kod|Posledný zaznamenaný kód
Načítám historii z Home Assistantu…|Loading history from Home Assistant…|Verlauf wird aus Home Assistant geladen…|Ładowanie historii z Home Assistanta…|Načítavam históriu z Home Assistanta…
Pro zvolené období nejsou data v Recorderu.|No Recorder data for the selected period.|Keine Recorder-Daten für den ausgewählten Zeitraum.|Brak danych Recorder dla wybranego okresu.|V Recorderi nie sú údaje za zvolené obdobie.
Historii se nepodařilo načíst.|Failed to load history.|Verlauf konnte nicht geladen werden.|Nie udało się wczytać historii.|Históriu sa nepodarilo načítať.
Historie|History|Verlauf|Historia|História
V nastavení zadej dostupnou kumulativní entitu plynoměru.|Enter an available cumulative gas meter entity in Settings.|Gib in den Einstellungen eine verfügbare kumulative Gaszähler-Entität ein.|W ustawieniach wpisz dostępną encję gazomierza z wartością narastającą.|V nastaveniach zadaj dostupnú kumulatívnu entitu plynomera.
Plynoměr musí mít stavovou třídu total nebo total_increasing.|The gas meter must use the total or total_increasing state class.|Der Gaszähler muss die Zustandsklasse total oder total_increasing verwenden.|Gazomierz musi mieć klasę stanu total lub total_increasing.|Plynomer musí mať triedu stavu total alebo total_increasing.
Načítám záznamy plynoměru…|Loading gas meter records…|Gaszählerdaten werden geladen…|Ładowanie odczytów gazomierza…|Načítavam záznamy plynomera…
Není dost údajů pro výpočet spotřeby.|Not enough data to calculate usage.|Nicht genügend Daten zur Verbrauchsberechnung.|Za mało danych do obliczenia zużycia.|Na výpočet spotreby nie je dostatok údajov.
dní|days|Tage|dni|dní
přerušené úseky|gaps|Unterbrechungen|przerwy|prerušené úseky
Předchozí období|Previous period|Vorheriger Zeitraum|Poprzedni okres|Predchádzajúce obdobie
Pro předchozí období chybí dost údajů.|Not enough data for the previous period.|Nicht genügend Daten für den vorherigen Zeitraum.|Brak wystarczających danych z poprzedniego okresu.|Pre predchádzajúce obdobie chýba dostatok údajov.
Den záznamu|Recorded day|Aufzeichnungstag|Dzień zapisu|Deň záznamu
Změna|Change|Änderung|Zmiana|Zmena
Cena|Cost|Kosten|Koszt|Cena
Spotřebu se nepodařilo načíst z Recorderu.|Failed to load usage data from Recorder.|Verbrauchsdaten konnten nicht aus Recorder geladen werden.|Nie udało się wczytać zużycia z Recorder.|Spotrebu sa nepodarilo načítať z Recordera.
Je potřeba údaj o venkovní teplotě, požadovaném výstupu a stavu vytápění.|Outdoor temperature, target flow temperature and heating state are required.|Außentemperatur, Vorlauf-Solltemperatur und Heizstatus werden benötigt.|Wymagana jest temperatura zewnętrzna, zadana temperatura zasilania i stan ogrzewania.|Je potrebný údaj o vonkajšej teplote, požadovanom výstupe a stave kúrenia.
Načítám historii topného okruhu…|Loading heating circuit history…|Heizkreisverlauf wird geladen…|Ładowanie historii obiegu grzewczego…|Načítavam históriu vykurovacieho okruhu…
Pro porovnání chybí zaznamenané hodiny s aktivním vytápěním.|No recorded heating hours are available for comparison.|Für den Vergleich fehlen aufgezeichnete Heizstunden.|Brak zarejestrowanych godzin aktywnego ogrzewania do porównania.|Na porovnanie chýbajú zaznamenané hodiny s aktívnym kúrením.
Průměry po venkovních pásmech za posledních 7 dní. Jednotlivé vzorky jsou od sebe hodinu.|Averages by outdoor temperature range over 7 days, using hourly samples.|Durchschnittswerte nach Außentemperaturbereich über 7 Tage, mit stündlichen Messwerten.|Średnie według zakresu temperatury zewnętrznej z 7 dni, na podstawie próbek godzinowych.|Priemery podľa vonkajších pásiem za posledných 7 dní zo vzoriek po hodine.
Venkovní pásmo|Outdoor range|Außentemperaturbereich|Zakres temperatury zewnętrznej|Vonkajšie pásmo
Požad. výstup|Target flow|Sollvorlauf|Zadane zasilanie|Požad. výstup
Místnost|Room|Raum|Pomieszczenie|Miestnosť
Vzorky|Samples|Messwerte|Próbki|Vzorky
až|to|bis|do|až
Topnou křivku se nepodařilo načíst.|Failed to load the heating curve.|Heizkurve konnte nicht geladen werden.|Nie udało się wczytać krzywej grzewczej.|Vykurovaciu krivku sa nepodarilo načítať.
Čas|Time|Zeit|Czas|Čas
Údaje EMS-ESP jsou znovu dostupné.|EMS-ESP data is available again.|EMS-ESP-Daten sind wieder verfügbar.|Dane EMS-ESP są ponownie dostępne.|Údaje EMS-ESP sú znova dostupné.
Údaje kotle z EMS-ESP jsou nedostupné.|Boiler data from EMS-ESP is unavailable.|Kesseldaten von EMS-ESP sind nicht verfügbar.|Dane kotła z EMS-ESP są niedostępne.|Údaje kotla z EMS-ESP sú nedostupné.
Hořák se zapnul.|The burner started.|Der Brenner ist gestartet.|Palnik się uruchomił.|Horák sa zapol.
Kotel přešel do vytápění.|The boiler started heating.|Der Kessel hat den Heizbetrieb gestartet.|Kocioł rozpoczął ogrzewanie.|Kotol prešiel do kúrenia.
Kotel začal připravovat teplou vodu.|The boiler started heating hot water.|Der Kessel hat die Warmwasserbereitung gestartet.|Kocioł rozpoczął podgrzewanie ciepłej wody.|Kotol začal pripravovať teplú vodu.
Změnil se poslední kód kotle|The last boiler code changed|Der letzte Kesselcode hat sich geändert|Ostatni kod kotła się zmienił|Posledný kód kotla sa zmenil
Tlak topné vody je pod nastavenou dolní mezí|Heating water pressure is below the lower limit|Der Heizwasserdruck liegt unter der Untergrenze|Ciśnienie wody grzewczej jest poniżej dolnego progu|Tlak vykurovacej vody je pod dolnou hranicou
Tlak topné vody je nad nastavenou horní mezí|Heating water pressure is above the upper limit|Der Heizwasserdruck liegt über der Obergrenze|Ciśnienie wody grzewczej jest powyżej górnego progu|Tlak vykurovacej vody je nad hornou hranicou
`;

export default rows;
