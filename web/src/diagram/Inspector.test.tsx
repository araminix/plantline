import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../i18n/i18n";
import { NODE_KINDS } from "../plants";
import { Inspector } from "./Inspector";
import { addNode, connect, emptyDiagram, type Diagram } from "./model";
import { COMMON, ELECTRICAL } from "./properties";

const actions = { onSelect: vi.fn(), onConnectFrom: vi.fn(), onDelete: vi.fn(), onRotate: vi.fn(), onFlip: vi.fn(), onDuplicate: vi.fn(), onAlign: vi.fn(), onDistribute: vi.fn() };

function show(diagram: Diagram, selection: { nodes: string[]; link: string | null }) {
    const onChange = vi.fn<(diagram: Diagram) => void>();
    const { container } = render(
        <I18nProvider>
            <Inspector diagram={diagram} selection={selection} issues={[]} onChange={onChange} {...actions} />
        </I18nProvider>,
    );
    return { onChange, fields: () => container.querySelectorAll(".field") };
}

describe("the properties panel", () => {
    beforeEach(() => localStorage.setItem("plantline.lang", '"en"'));
    afterEach(cleanup);

    it("shows every element's general fields, its kind's electrical fields and its notes", () => {
        for (const kind of NODE_KINDS) {
            const added = addNode(emptyDiagram("substation"), kind, 0, 0);
            const { fields } = show(added.diagram, { nodes: [added.id], link: null });
            // Label and designation, the common fields, a busbar's length, the electrical fields and the notes
            expect(fields().length, kind).toBe(2 + COMMON.length + (kind === "busbar" ? 1 : 0) + ELECTRICAL[kind].length + 1);
            cleanup();
        }
    });

    it("edits the properties several selected elements share, on all of them at once", () => {
        const a = addNode(emptyDiagram("substation"), "breaker", 0, 0);
        const b = addNode(a.diagram, "breaker", 200, 0);
        const c = addNode(b.diagram, "busbar", 0, 200);
        const diagram: Diagram = { ...c.diagram, nodes: c.diagram.nodes.map((node, i) => ({ ...node, props: { voltageKv: 33, ratedCurrentA: i === 0 ? 630 : 1250, ...(node.kind === "breaker" ? { breakingCurrentKa: 25 } : {}) } })) };

        // Two breakers and a busbar share the common fields, the voltage and the rated current, not the breaking current
        const { onChange } = show(diagram, { nodes: [a.id, b.id, c.id], link: null });
        const card = screen.getByRole("region", { name: "Shared properties" });
        expect([...card.querySelectorAll(".field > span:first-child")].map((label) => label.textContent)).toEqual(["Status", "Manufacturer", "Model", "Voltage", "Rated current"]);
        expect((screen.getByRole("textbox", { name: /^Voltage/ }) as HTMLInputElement).value).toBe("33");
        const current = screen.getByRole("textbox", { name: /^Rated current/ }) as HTMLInputElement;
        expect([current.value, current.placeholder]).toEqual(["", "Mixed"]);

        // Left empty, a mixed field changes nothing; a value goes onto every one, as one change
        fireEvent.blur(current);
        expect(onChange).not.toHaveBeenCalled();
        fireEvent.change(current, { target: { value: "2000" } });
        fireEvent.blur(current);
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange.mock.calls[0]![0].nodes.map((node) => node.props.ratedCurrentA)).toEqual([2000, 2000, 2000]);
        expect(onChange.mock.calls[0]![0].nodes.map((node) => node.props.breakingCurrentKa)).toEqual([25, 25, undefined]);

        // The status goes onto all of them too, and a shared value emptied is removed from all
        fireEvent.click(screen.getByRole("radio", { name: "Planned" }));
        expect(onChange.mock.calls[1]![0].nodes.map((node) => node.props.status)).toEqual(["planned", "planned", "planned"]);
        const voltage = screen.getByRole("textbox", { name: /^Voltage/ });
        fireEvent.change(voltage, { target: { value: "" } });
        fireEvent.blur(voltage);
        expect(onChange.mock.calls[2]![0].nodes.map((node) => node.props.voltageKv)).toEqual([undefined, undefined, undefined]);
    });

    it("saves a property with its unit's number, and refuses a fraction of a module", () => {
        const added = addNode(emptyDiagram("solar"), "pvArray", 0, 0);
        const { onChange } = show(added.diagram, { nodes: [added.id], link: null });
        const modules = screen.getByRole("textbox", { name: "Modules" });
        fireEvent.change(modules, { target: { value: "10.5" } });
        fireEvent.blur(modules);
        expect(onChange).not.toHaveBeenCalled();
        expect((modules as HTMLInputElement).value).toBe("");
        const power = screen.getByRole("textbox", { name: /^Peak power/ });
        fireEvent.change(power, { target: { value: "1250,5" } });
        fireEvent.blur(power);
        expect(onChange.mock.calls[0]![0].nodes[0]!.props).toEqual({ peakPowerKwp: 1250.5 });
    });

    it("gives a line its kind, status and electrical fields", () => {
        const a = addNode(emptyDiagram("solar"), "inverter", 0, 0);
        const b = addNode(a.diagram, "transformer", 0, 200);
        const linked = connect(b.diagram, a.id, b.id)!;
        const { onChange } = show(linked, { nodes: [], link: linked.links[0]!.id });
        fireEvent.click(screen.getByRole("combobox", { name: "Kind" }));
        fireEvent.click(screen.getByRole("option", { name: "Cable" }));
        expect(onChange.mock.calls[0]![0].links[0]!.props).toEqual({ lineKind: "cable" });
        expect(screen.getByRole("textbox", { name: /^Length/ })).toBeTruthy();
    });
});
