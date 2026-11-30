import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { I18nProvider } from "./i18n/i18n";

const renderApp = () =>
    render(
        <I18nProvider>
            <App />
        </I18nProvider>,
    );

const palette = () => within(screen.getByRole("complementary", { name: "Elements" }));
/** Opens the list with this name and chooses an option. */
const choose = (list: string, option: string) => {
    fireEvent.click(screen.getByRole("combobox", { name: list }));
    fireEvent.click(screen.getByRole("option", { name: option }));
};
const keptNodes = (): { label: string; kind: string }[] => JSON.parse(JSON.parse(localStorage.getItem("plantline.diagram")!)).diagram.nodes;
const kept = (): { plantType: string; nodes: { x: number; y: number }[]; notes: unknown[] } => JSON.parse(JSON.parse(localStorage.getItem("plantline.diagram")!)).diagram;
const plantShown = () => screen.getByRole("combobox", { name: "Plant type" }).querySelector(".select-value")!.textContent;
const diagramWrites = (setItem: { mock: { calls: unknown[][] } }) => setItem.mock.calls.filter(([key]) => key === "plantline.diagram").length;

describe("the app", () => {
    beforeEach(() => {
        localStorage.clear();
        localStorage.setItem("plantline.lang", '"en"');
    });
    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("asks for the plant type on the first visit and shows that plant's elements first", () => {
        renderApp();
        fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Wind farm" }));
        expect(screen.queryByRole("dialog")).toBeNull();
        expect(palette().getAllByRole("listitem")[0]!.textContent).toBe("Wind turbine");
    });

    it("changes the palette with the plant type and keeps the diagram", () => {
        localStorage.setItem("plantline.plant", '"solar"');
        const { container } = renderApp();
        expect(palette().getAllByRole("listitem")[0]!.textContent).toBe("PV array");
        fireEvent.click(palette().getByRole("button", { name: "Inverter" }));
        choose("Plant type", "Battery storage");
        expect(palette().getAllByRole("listitem")[0]!.textContent).toBe("Battery");
        expect(palette().queryByRole("button", { name: "PV array" })).toBeNull();
        expect(container.querySelectorAll("[data-node]")).toHaveLength(1);
    });

    it("adds an element from the palette, selects it, and undoes it", () => {
        localStorage.setItem("plantline.plant", '"substation"');
        const { container } = renderApp();
        fireEvent.click(palette().getByRole("button", { name: "Transformer" }));
        expect(container.querySelectorAll("[data-node]")).toHaveLength(1);
        expect(screen.getByRole("heading", { name: "Transformer" })).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "Undo" }));
        expect(container.querySelectorAll("[data-node]")).toHaveLength(0);
    });

    it("names the browser tab after the diagram", () => {
        localStorage.setItem("plantline.plant", '"substation"');
        renderApp();
        expect(document.title).toBe("plantline");
        const name = screen.getByRole("textbox", { name: "Name" });
        fireEvent.change(name, { target: { value: " Field A " } });
        fireEvent.blur(name);
        expect(document.title).toBe("Field A · plantline");
        fireEvent.click(screen.getByRole("button", { name: "Undo" }));
        expect(document.title).toBe("plantline");
    });

    it("keeps the diagram in the browser between visits", () => {
        localStorage.setItem("plantline.plant", '"hydro"');
        const first = renderApp();
        fireEvent.click(palette().getByRole("button", { name: "Generator" }));
        first.unmount();
        const { container } = renderApp();
        expect(container.querySelectorAll("[data-node]")).toHaveLength(1);
    });

    it("turns the page right to left in Arabic", async () => {
        localStorage.setItem("plantline.plant", '"solar"');
        renderApp();
        choose("Language", "العربية");
        await waitFor(() => expect(screen.getByRole("tab", { name: "المخطط أحادي الخط" })).toBeTruthy());
        expect(document.documentElement.dir).toBe("rtl");
        expect(document.documentElement.lang).toBe("ar");
    });

    it("switches between the light and dark themes", () => {
        localStorage.setItem("plantline.plant", '"solar"');
        localStorage.setItem("plantline.theme", '"light"');
        renderApp();
        act(() => fireEvent.click(screen.getByRole("button", { name: "Dark theme" })));
        expect(document.documentElement.dataset.theme).toBe("dark");
        expect(screen.getByRole("button", { name: "Light theme" })).toBeTruthy();
    });

    it("saves typed text onto the element it was typed for, not the one clicked next", () => {
        localStorage.setItem("plantline.plant", '"substation"');
        const { container } = renderApp();
        fireEvent.click(palette().getByRole("button", { name: "Transformer" }));
        fireEvent.click(palette().getByRole("button", { name: "Circuit breaker" }));
        const [transformer, breaker] = [...container.querySelectorAll("[data-node]")] as [Element, Element];
        fireEvent.pointerDown(transformer, { pointerId: 1 });
        fireEvent.pointerUp(transformer, { pointerId: 1 });
        const field = screen.getByRole("textbox", { name: "Label" });
        act(() => field.focus());
        fireEvent.change(field, { target: { value: "T1" } });
        fireEvent.pointerDown(breaker, { pointerId: 1 });
        // A browser moves focus away from the field after the pointer goes down
        act(() => (document.activeElement as HTMLElement | null)?.blur());
        expect(keptNodes().map((node) => [node.kind, node.label])).toEqual([
            ["transformer", "T1"],
            ["breaker", ""],
        ]);
        expect((screen.getByRole("textbox", { name: "Label" }) as HTMLInputElement).value).toBe("");
    });

    it("saves a drag once, at its end, not on every frame", () => {
        localStorage.setItem("plantline.plant", '"substation"');
        const { container } = renderApp();
        fireEvent.click(palette().getByRole("button", { name: "Transformer" }));
        const svg = container.querySelector("svg.canvas")!;
        const node = container.querySelector("[data-node]")!;
        const setItem = vi.spyOn(Storage.prototype, "setItem");
        fireEvent.pointerDown(node, { pointerId: 1, clientX: 100, clientY: 100 });
        for (let step = 1; step <= 10; step++) fireEvent.pointerMove(svg, { pointerId: 1, clientX: 100 + step * 10, clientY: 100 });
        fireEvent.pointerUp(svg, { pointerId: 1, clientX: 200, clientY: 100 });
        expect(diagramWrites(setItem)).toBe(1);
        fireEvent.click(screen.getByRole("button", { name: "Undo" }));
        expect(diagramWrites(setItem)).toBe(2);
    });

    it("starts a new diagram from the logo: asks its plant type and start, and undo brings the old one back", () => {
        localStorage.setItem("plantline.plant", '"substation"');
        const { container } = renderApp();
        fireEvent.click(palette().getByRole("button", { name: "Transformer" }));
        const logo = screen.getByRole("button", { name: "plantline, New diagram" });
        act(() => logo.focus());
        fireEvent.click(logo);
        const dialog = within(screen.getByRole("dialog", { name: "New diagram" }));
        expect((dialog.getByRole("radio", { name: "Substation" }) as HTMLInputElement).checked).toBe(true);
        expect(document.activeElement).toBe(dialog.getByRole("radio", { name: "Substation" }));
        expect(dialog.getByText(/replaces the current diagram/)).toBeTruthy();
        fireEvent.click(dialog.getByRole("radio", { name: "Wind farm" }));
        fireEvent.click(dialog.getByRole("radio", { name: /^Example/ }));
        expect((dialog.getByRole("textbox", { name: "Name" }) as HTMLInputElement).placeholder).toBe("Example: Wind farm");
        fireEvent.click(dialog.getByRole("button", { name: "Create" }));
        expect(screen.queryByRole("dialog")).toBeNull();
        expect(document.activeElement).toBe(logo);
        expect(plantShown()).toBe("Wind farm");
        expect(keptNodes().some((node) => node.kind === "windTurbine")).toBe(true);
        fireEvent.click(screen.getByRole("button", { name: "Undo" }));
        expect(container.querySelectorAll("[data-node]")).toHaveLength(1);
        // The old diagram comes back as what it was, not as a wind farm
        expect(plantShown()).toBe("Substation");
        expect(kept().plantType).toBe("substation");
    });

    it("opens a file as one step: undo brings the diagram it replaced back, with its plant type", async () => {
        localStorage.setItem("plantline.plant", '"substation"');
        const { container } = renderApp();
        fireEvent.click(palette().getByRole("button", { name: "Transformer" }));
        const file = JSON.stringify({ format: "plantline", version: 3, diagram: { plantType: "wind", name: "Ridge", nodes: [], links: [], notes: [] } });
        fireEvent.change(container.querySelector('input[type=file][accept*="json"]')!, { target: { files: [new File([file], "ridge.plantline.json", { type: "application/json" })] } });
        await waitFor(() => expect(plantShown()).toBe("Wind farm"));
        expect(container.querySelectorAll("[data-node]")).toHaveLength(0);
        fireEvent.click(screen.getByRole("button", { name: "Undo" }));
        expect(container.querySelectorAll("[data-node]")).toHaveLength(1);
        expect(plantShown()).toBe("Substation");
    });

    it("keeps a plant type chosen in the header through undo", () => {
        localStorage.setItem("plantline.plant", '"substation"');
        renderApp();
        fireEvent.click(palette().getByRole("button", { name: "Transformer" }));
        choose("Plant type", "Hydropower");
        fireEvent.click(palette().getByRole("button", { name: "Generator" }));
        fireEvent.click(screen.getByRole("button", { name: "Undo" }));
        fireEvent.click(screen.getByRole("button", { name: "Undo" }));
        expect(plantShown()).toBe("Hydropower");
        expect(kept().plantType).toBe("hydro");
    });

    it("duplicates, copies and selects texts and areas like elements", () => {
        localStorage.setItem("plantline.plant", '"substation"');
        renderApp();
        fireEvent.click(palette().getByRole("button", { name: "Transformer" }));
        fireEvent.click(screen.getByRole("button", { name: "Add a text" }));
        fireEvent.click(screen.getByRole("button", { name: "Duplicate" }));
        expect(kept().notes).toHaveLength(2);
        fireEvent.keyDown(window, { key: "d", ctrlKey: true });
        expect(kept().notes).toHaveLength(3);
        fireEvent.keyDown(window, { key: "c", ctrlKey: true });
        fireEvent.keyDown(window, { key: "v", ctrlKey: true });
        expect(kept().notes).toHaveLength(4);
        // Everything is selected, notes too
        fireEvent.keyDown(window, { key: "a", ctrlKey: true });
        fireEvent.keyDown(window, { key: "Delete" });
        expect(kept()).toMatchObject({ nodes: [], notes: [] });
    });

    it("leaves the selection alone while a menu takes the keys", () => {
        localStorage.setItem("plantline.plant", '"substation"');
        renderApp();
        fireEvent.click(palette().getByRole("button", { name: "Transformer" }));
        const { x, y } = kept().nodes[0]!;
        fireEvent.click(screen.getByRole("button", { name: "File" }));
        fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
        fireEvent.keyDown(document.activeElement!, { key: "Delete" });
        fireEvent.keyDown(document.activeElement!, { key: "Escape" });
        expect(kept().nodes[0]).toMatchObject({ x, y });
        // Still selected: the arrow now moves it
        fireEvent.keyDown(window, { key: "ArrowDown" });
        expect(kept().nodes[0]).toMatchObject({ x, y: y + 20 });
    });

    it("opens a menu on a right click: for the element there, or for the empty drawing", () => {
        localStorage.setItem("plantline.plant", '"substation"');
        const { container } = renderApp();
        fireEvent.click(palette().getByRole("button", { name: "Transformer" }));
        fireEvent.keyDown(window, { key: "Escape" });
        const svg = container.querySelector("svg.canvas")!;
        const items = () => within(screen.getByRole("menu")).getAllByRole("menuitem");
        const pick = (name: string) => fireEvent.click(within(screen.getByRole("menu")).getByRole("menuitem", { name }));

        // On an element: it is selected, and the menu acts on it
        fireEvent.contextMenu(container.querySelector("[data-node]")!, { clientX: 100, clientY: 100 });
        expect(items().map((item) => item.textContent!.replace(/(Enter|Ctrl .|Del|R|⇧ .)$/, ""))).toEqual(["Connect from here", "Duplicate", "Copy", "Cut", "Rotate 90°", "Flip", "Zoom to selection", "Delete"]);
        expect(document.activeElement).toBe(items()[0]);
        pick("Copy");
        expect(screen.queryByRole("menu")).toBeNull();

        // On the empty drawing: paste where the pointer is
        fireEvent.contextMenu(svg, { clientX: 300, clientY: 300 });
        expect(items().map((item) => item.textContent!.replace(/(Ctrl .|⇧ .)$/, ""))).toEqual(["Paste here", "Add a text", "Add an area", "Select all", "Fit to screen"]);
        pick("Paste here");
        expect(kept().nodes).toHaveLength(2);
        expect(kept().nodes[1]).toMatchObject({ x: 260, y: 260 });

        // Escape closes it and changes nothing; Delete in the menu removes what was clicked
        fireEvent.contextMenu(svg, { clientX: 300, clientY: 300 });
        fireEvent.keyDown(document.activeElement!, { key: "Escape" });
        expect(screen.queryByRole("menu")).toBeNull();
        fireEvent.keyDown(window, { key: "Escape" });
        fireEvent.contextMenu(container.querySelector("[data-node]")!, { clientX: 100, clientY: 100 });
        pick("Delete");
        expect(kept().nodes).toHaveLength(1);
    });

    it("does not drag with the right mouse button", () => {
        localStorage.setItem("plantline.plant", '"substation"');
        const { container } = renderApp();
        fireEvent.click(palette().getByRole("button", { name: "Transformer" }));
        const { x, y } = kept().nodes[0]!;
        const svg = container.querySelector("svg.canvas")!;
        const drag = (button: number) => {
            fireEvent.pointerDown(container.querySelector("[data-node]")!, { pointerId: 1, pointerType: "mouse", button, clientX: 100, clientY: 100 });
            fireEvent.pointerMove(svg, { pointerId: 1, pointerType: "mouse", clientX: 200, clientY: 100 });
            fireEvent.pointerUp(svg, { pointerId: 1, pointerType: "mouse", button, clientX: 200, clientY: 100 });
        };
        drag(2);
        expect(kept().nodes[0]).toMatchObject({ x, y });
        drag(0);
        expect(kept().nodes[0]).toMatchObject({ x: x + 100, y });
    });

    it("leaves the diagram as it is when the new diagram is cancelled", () => {
        localStorage.setItem("plantline.plant", '"hydro"');
        const { container } = renderApp();
        fireEvent.click(palette().getByRole("button", { name: "Generator" }));
        fireEvent.click(screen.getByRole("button", { name: "plantline, New diagram" }));
        fireEvent.click(within(screen.getByRole("dialog")).getByRole("radio", { name: "Solar PV" }));
        fireEvent.keyDown(window, { key: "Escape" });
        expect(screen.queryByRole("dialog")).toBeNull();
        expect(container.querySelectorAll("[data-node]")).toHaveLength(1);
        expect(plantShown()).toBe("Hydropower");
    });

    it("says so when the browser cannot keep the diagram", () => {
        localStorage.setItem("plantline.plant", '"substation"');
        renderApp();
        expect(screen.queryByRole("alert")).toBeNull();
        vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new DOMException("full", "QuotaExceededError");
        });
        fireEvent.click(palette().getByRole("button", { name: "Transformer" }));
        expect(screen.getByRole("alert").textContent).toMatch(/could not keep the diagram/);
    });
});
