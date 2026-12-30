# Kopfkino: 3D-Kinostil (seit 30.12.2026, loest die Zeichenfiguren ab)

Ziel: hoechstens 2 Videos am Tag, dafuer richtig gute. Echte 3D-Menschen mit Mimik, Lippenbewegung und
Bewegungsaufnahmen, Kamerafahrten, Action, Raumklang. `vorlagen/` ist der ALTE Stil und wird nicht mehr benutzt.
Massstab fuer Bild, Tempo und Ton: `videos/pilot-dreh-dich-nicht-um.mp4` mit `kino3d/beispiel/`.

## Ablauf
1. `sh setup.sh` richtet `/home/claude/film` ein. Dort arbeiten, nicht im Repo.
2. Figuren und Bewegungen laden: `python3 get.py Female_Adult_08 Business_Male_02 f_run_fast_01 m_walk_slow_01 ...`
   Namen stehen in `rocketbox.txt`. Nur Erwachsene nehmen. Bewegungen f_/m_ passen auf alle Figuren.
3. `story.py` schreiben (Stimmen, Dialoge, Pausen, Geraeusche), dann `python3 audio.py story.py` -> timeline.json, a.wav.
   Nur Stimmen und Zeiten: `python3 audio.py story.py nur`.
4. `story.js` schreiben (Bildregie je Einstellung; ids wie in story.py). Beispiel genau lesen und als Muster nehmen.
5. `node render.mjs vorschau` -> chk.jpg ANSEHEN. Einzelne Szenen mit 5 Bildern: `node render.mjs vorschau id id`.
   Korrigieren, bis jede Einstellung sitzt.
6. `nohup node render.mjs > r.log 2>&1 &` braucht 1 bis 1,5 Sekunden pro Bild, also 35 bis 50 Minuten fuer 65 Sekunden.
   In Schritten von hoechstens 9 Minuten warten (`sleep 540; cat r.log`), den Lauf vorher nicht beenden.
   Fertige Szenen bleiben in szenen/ liegen; einzelne neu: `node render.mjs id`. Ergebnis: film.mp4 (unter 90 MB halten).

## Regie
- Bild und Ton in Sekunde 1: Gefahr, Frage oder Ueberraschung. Kein Titel, keine Einleitung.
- Alle 1,5 bis 3 Sekunden neue Einstellung oder deutliche Bewegung. Nah, halbtotal, Fuesse, Schulterblick, Verfolgung mischen.
- Mindestens zwei echte Actionmomente (Rennen, Licht faellt aus, Tuer, Hupe, Verstecken) und ein stiller Spannungsmoment.
- Figuren reden miteinander, wenig Erzaehler. Kurze Saetze. Modus 'schrei', 'fluestern', 'ruhig' gezielt einsetzen.
- Der Schluss dreht die Geschichte und fuehrt moeglichst nahtlos zum ersten Satz zurueck.
- Laenge 62 bis 70 Sekunden.
- Jede Folge: andere Figuren, andere Kulisse, andere Lichtfarben. Neue Kulissen als eigene Datei bauen
  (Muster garage.js) und in kino3d/kulissen/ ablegen, damit sie spaeter wiederverwendet werden.
- Auch Comedy und Fakten in diesem 3D-Stil: Figuren erleben den Fakt, statt dass Tafeln gezeigt werden.
- Keine Rollenklischees: Bedrohliche Figuren nicht ueber Hautfarbe, Herkunft oder Religion zeichnen.

## Technik, die leicht schiefgeht
- Einheit cm, Figuren schauen nach +z, Kopf ca. 160 hoch. pose() bewegt Laufende von selbst vorwaerts.
- Lichter nah am Gesicht (unter 200 cm) nur mit Staerke 0.1 bis 0.5, sonst ueberstrahlt die Haut.
- g.focus auf die wichtige Person setzen, wenn S.look auf einen weit entfernten Punkt zielt.
- Untertitel liegen bei y=1400. Gesichter und wichtige Dinge in die Bildmitte oder darueber.
- Aufnahmen liegen in stimmen/ (Zwischenspeicher). Nach dem Rendern nicht loeschen, sonst passt der Ton nicht mehr zum Bild.
- Wird eine Zeile im Text geaendert, alle Szenen neu rendern, deren Laenge sich dadurch aendert.
- Stimmen: sid 0, 1, 3, 4 weiblich, 2 tiefer weiblich, 5 bis 9 maennlich. Pro Figur eine eigene Stimme.

Figuren und Bewegungen: Microsoft Rocketbox Avatar Library, MIT-Lizenz. Schrift: Montserrat, OFL.
