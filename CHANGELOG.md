# Changelog

All notable changes are listed here. The project follows [Semantic Versioning](https://semver.org/).

## Unreleased

### Added

- A New diagram dialog, opened from the File menu or by clicking the logo: choose the plant type, an empty sheet or
  the example, and a name. With a diagram open it says the diagram is replaced, offers Save, and Undo brings the old
  one back.
- Each language has its flag in the language list.
- On a phone the map's legend is one row of its colours until it is tapped open, and stays as it was left.
- Several selected elements show the properties they share (status, manufacturer, model and the electrical fields
  all of them have): a value typed there is set on every one as one undo step, and a field whose values differ
  says "Mixed".
- A menu on a right click in the diagram (or the keyboard's menu key): on an element or a selection Connect from
  here, Duplicate, Copy, Cut, Rotate, Flip, Zoom to selection and Delete; on the empty drawing Paste here, Add a
  text or an area there, Select all and Fit to screen; on a line Route automatically and Delete.
- The browser tab is named after the diagram, or the drawing on the map ("Field A · plantline").
- A solar drawing's CSV export has its installed capacity in kWp, in a column and a row of its own.
- A check for groups of connected elements with no path to a grid connection; clicking it selects the group.

### Changed

- Every list (plant type, language, element and line fields, drawing units, UTM zone, layers and blocks) opens the
  app's own list instead of the browser's: symbols and flags beside the names, the chosen one ticked, light and dark,
  right to left in Arabic and Persian, and kept within the screen. Arrow keys, typing a name, Enter and Escape work
  as before.
- The warning before reading a drawing too large for the device is the app's own dialog, not the browser's.
- Opening a diagram file is one step: Undo brings back the diagram it replaced.

### Fixed

- Texts and areas can be duplicated, copied and pasted, and Select all selects them too.
- Number fields read Persian, Arabic and Hindi digits and grouped thousands ("۳۴٫۵", "1.234,5") instead of
  dropping them.
- Arrow keys, Delete and Escape pressed in an open menu no longer move, delete or deselect the selected elements.
- Undoing a new diagram of another plant type brings the old diagram back with its own plant type.
- The right mouse button no longer drags elements or selects areas.
- Right after a new version of the site went live, a drawing could fail with "The drawing reader could not be
  loaded": the browser still had the last version's start file of the reader, which names files that were replaced.
  The app now asks for that file by its build.

## 0.7.0

For everyone: the diagram by keyboard and screen reader, counts and numbers as each language writes them, and
map tiles set in one place.

### Added

- Keyboard and screen readers: Tab reaches every element of the diagram (selecting it and bringing it into view);
  arrows move it, R turns it, Delete removes it, and Enter on one element and then another connects them. Dialogs
  keep the focus inside. The shortcuts sheet lists Tab and Enter.
- Counts in every language's plural forms ("1 element", "5 элементов", Arabic's six forms), and the ratings in the
  drawing and its exports in the language's digits and decimal mark (Persian ۳۳/۰٫۴ kV).
- Map tiles in one settings file, `web/src/layout/tiles.ts`; the build writes their servers into the page's Content
  Security Policy. The providers' terms, and what to use for heavy use, are in the architecture notes.

### Changed

- The map's attribution links to OpenStreetMap's copyright page and says "Powered by Esri", as their terms ask.

### Fixed

- Screen readers name each element by its kind and its label as drawn, the zoom level by its value, and the example
  and sample cards by their visible names (voice control finds them all); the plant layout's tab no longer points at
  a panel that is not there yet.

## 0.6.0

A refreshed interface, ready-made examples, and samples drawn as real plant drawings on real ground.

### Added

- Ready-made example diagrams, one per plant type (solar, wind, storage, hydropower, substation, transmission line),
  connected and with no problems to check: open any of them from the empty diagram (another plant type's switches
  the plant type) or the current one from the File menu.
- Drop a DWG or DXF onto the plant layout to read it, also over a drawing already open.

### Changed

- A refreshed interface. The header shows the two views as one control and the plant type and language as pills;
  on a phone it is one row, with plant type, language and theme (now also System) in a menu. The toolbar has words
  beside its icons on wide screens, a More menu on narrower ones, and the diagram's problems at a glance; on a phone
  the rest of the tools are in the bottom bar's menu. The palette has a search and groups that fold, one row per
  element.
- Properties start with the element's symbol, name and kind and one row of actions; fields are on cards, side by
  side, with units inside the boxes, the status as a segmented control and the notes folded away. A selected element
  has an accent outline with a soft glow; the element under the pointer a quiet tint.
- The plant layout's map has zoom buttons in the app's colours, Satellite and Fit named on one card, a legend with
  the amounts, a dark tooltip and a scale bar. Its panel starts with the drawing's name, coordinate system and size
  and (solar) the capacity in large figures; placement, layers and blocks, name patterns and export fold away with a
  summary.
- First use: the empty diagram shows three steps, the examples and Open a file; the plant layout opens on a drop
  zone and a card per sample, each saying what it holds (another plant type's sample switches the plant type).

- The sample drawings are drawn as real plant drawings are: on a sheet with a title block, legend, notes, details and
  coordinate grid, with the layers, blocks and attributes design teams use, and (for the solar, wind, hydropower and
  transmission samples) on real ground: contours, streams and the river from SRTM elevations, in UTM coordinates
  that land where the plant was laid out. A 10 MWp solar plant (316 tables, 25 string inverters), a 45 MW wind farm
  on ridge tops, a 50 MW / 100 MWh storage site, a 13 MW run-of-river plant along a real valley, a 154/33 kV
  substation drawn in millimetres and a 13.6 km 154 kV line with 38 towers.

### Fixed

- A drawing open on the plant layout no longer reports an error when the diagram view is shown and the map is
  hidden.
- The diagram's overview shows the drawing centred.
- In Arabic and Persian, the map's satellite and fit buttons no longer lie under the zoom buttons.

## 0.5.0 (unreleased)

Plant layouts that work with real drawings.

### Added

- A drawing in local coordinates waits for a click on the map where the plant is, instead of landing at latitude 0,
  longitude 0; one in coordinates that look projected switches to map coordinates and asks for the zone.
- Layers and blocks: the drawing's own blocks and layers with their counts; choose what each is (or Not counted, or
  leave a block out with what is inside, for a key plan that repeats the plant); show or hide layers. The name
  patterns moved under Advanced.
- PV modules are recognised (block names such as "590W", panel layers), and PVcase tables ("… PVBlock").
- The solar capacity comes from the modules counted in the drawing, with the module power read from their block
  names; the modules per table typed are used only when the drawing has no module blocks.
- A legend on the map; hover, click or tap a counted object to see its kind, ID, block, layer and attributes; search
  the found objects and show one on the map.
- The solar sample's tables hold their 56 module blocks.
- A drawing opened again (same file name and size) comes back with its unit, place, block and layer choices, hidden
  layers, name patterns and module figures; the 20 used last are remembered in the browser. Edited name patterns
  survive a change of plant type.

### Fixed

- The map keeps its centre right when its box changes without the window changing.
- A unit that makes the plant implausibly small or large is noticed ("In mm, this plant would be 1.5 m across. Is the
  drawing in m?"), with a button to use the suggested unit.

## 0.4.0 (unreleased)

Complete properties.

### Added

- Properties for each kind of element, grouped in General, Electrical and Notes, with units and checks of what is
  typed: status (existing, planned, out of service), manufacturer, model and notes for all; for example a
  transformer's HV, LV and tertiary voltage, rated power, vector group and impedance, an inverter's AC and DC power,
  AC voltage, maximum DC voltage and MPPTs, a PV array's peak power, modules, module power, strings and modules per
  string, currents and breaking current for switchgear, ratio and accuracy class for instrument transformers.
- Properties for lines: kind (cable, overhead line, busduct), status, voltage, length, conductor or cable type,
  cross-section, circuits, rated current, notes.
- The drawing shows each element's voltages and main ratings under its name; planned equipment is dashed and
  equipment out of service faded, in exports too.
- Checks: voltages compared on each side of a transformer; an inverter with its DC and AC sides mixed up; PV modules
  that are not strings × modules per string.

### Changed

- File format version 3: each element's `voltageKv` and `ratingKva` become `props` with its kind's fields, and lines
  have `props`. Version 1 and 2 files open, their voltage and rating moved to the kind's fields (a rating the kind has
  no field for goes into its notes), and save as version 3.

## 0.3.0 (unreleased)

A real diagram editor.

### Added

- Drag elements from the palette onto the diagram (on a touch screen, hold them a moment first); a tapped element
  takes the free spot nearest the middle of the view, so new elements never pile up on each other.
- Connection points: drag from one onto another element to connect them; drag a selected line's end onto another
  element to reconnect it. A dashed line and an outlined target show where it will connect.
- Line routes: drag a segment to move it, an end segment to add a bend; double-click a segment to remove it; Route
  automatically; straight lines as an option. Routes are saved in the file (format version 2; version 1 files still
  open).
- Group editing: select an area by dragging over the empty drawing (CAD style: left to right selects what is inside,
  right to left what it touches; on a touch screen, hold still first); Ctrl+A; copy, cut, paste and duplicate; arrow
  keys nudge; rotate 90° and flip (elements and groups, busbars stand upright); align edges and centres; space evenly.
- Resize a busbar by dragging its ends; drag an element's label to another place.
- Texts and areas (dashed boxes with a title, resized by their corner) to annotate the diagram.
- The zoom level in the toolbar (press it for 100 %), zoom to selection, and an overview map on wide screens.
- A shortcuts sheet (the toolbar's Shortcuts button or `?`) in every language; Shift+1, Shift+2 and Shift+0 fit,
  zoom to the selection and return to 100 %.

### Changed

- Dragging the empty drawing with a mouse now selects an area; pan with the middle button, Space and drag, or a
  finger.
- A new logo, a busbar with three feeders, and a green colour in both themes.
- The Inter and Estedad fonts, served with the site: Persian and Arabic look the same on every device.
- Icons for a phone's home screen and a picture for link previews.

### Fixed

- A line from an element whose only lead points away (a grid connection under its busbar) no longer runs back through
  the symbol; it goes around it.

## 0.2.0 (unreleased)

### Fixed

- The File menu opens over the page: no toolbar or panel hides it any more; arrow keys move through it, Escape closes
  it and returns to its button.
- Text typed in the properties panel is saved onto its own element, never onto the element clicked next.
- The diagram is saved in the browser once per change, not on every frame of a drag; a full or blocked browser storage
  is reported.
- An unexpected error shows a message with Reload and "Download the diagram" instead of a blank page.
- A menu stays under its button while the page or a toolbar scrolls, instead of closing (seen on phones).
- **Large drawings no longer crash the browser tab.** The reader keeps every block once with its transform instead of
  copying it everywhere it is used, sends the points as binary instead of text, and leaves out texts; the map draws
  each block's shapes once per copy through a transform, with dots for copies too small to see. A real 7.5 MB plant
  drawing with 27,000 nested block copies: read in 10 s instead of 61 s (2 s compiled ahead of time, below), reader memory 0.5 GB instead of 1.3 GB, and
  the page receives 12 MB instead of 77 million characters; zooming redraws in under 100 ms.
- Arrays of block copies (MINSERT) show every copy, not only the first.
- Move and turn a drawing on the map by dragging its handles; it follows smoothly however large it is.
- The drawing reader is compiled ahead of time: the real plant drawing above opens in about 3.5 s instead of 11 s, for
  a one-time download of 6.5 MB instead of 2.7 MB.
- A drawing reader that cannot start (a file of it failed to download) is reported within seconds with "Try again",
  instead of a "took too long" after two minutes.
- While a drawing is read, the time so far and Cancel are shown, instead of a fixed two-minute limit; a drawing likely
  too large for the device's memory is read only after asking.
- CI reads a generated plant the size of a real one three times within limits of time and memory, and limits the
  compressed download of the app and the reader.
- The documents no longer say that the reader's worker protects the page from running out of memory: it shares the
  page's memory; the question before large drawings does.
- Scaled blocks with a base point are placed correctly.

## 0.1.0 (unreleased)

The first version.

### Single-line diagrams

- Six plant types (solar PV, wind farm, battery storage, hydropower, substation, transmission line), each with its own
  palette; 23 element types in the style of IEC 60617.
- Add, drag on the grid, connect, edit (label, IEC 81346 reference designation, voltage, rating), delete; undo and
  redo; automatic arrangement.
- Checks: grid connection, unconnected elements, voltage mismatches, duplicate designations.
- Kept in the browser; saved and opened as `.plantline.json`; exported as SVG and PNG; printed or saved as PDF.

### Plant layouts

- DWG and DXF read in the browser (ACadSharp on WebAssembly, in a worker).
- Objects recognised and counted, or measured, with editable rules per plant type; solar capacity.
- Placed on the map on a point with a rotation, or in UTM or any proj4 system; plain map or satellite imagery.
- GeoJSON and CSV exports; a sample drawing for every plant type.

### Everywhere

- 14 languages, Arabic and Persian right to left; light and dark themes; phones and tablets.
- No account, no server, no tracking.
