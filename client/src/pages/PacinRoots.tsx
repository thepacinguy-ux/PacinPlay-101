import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { ArrowLeft, ChevronDown, ChevronRight, Copy, Download, FileText, GitBranch, Maximize2, Pencil, Plus, Search, Trash2, Users, X, ZoomIn, ZoomOut } from "lucide-react";
import { useLocation } from "wouter";
import { PACINROOTS_LOGO } from "@/const";
import { pacinConfirm } from "@/components/PacinModal";

type RelationshipType = "Father" | "Mother" | "Parent" | "Son" | "Daughter" | "Child" | "Spouse" | "Partner" | "Ex-Spouse" | "Brother" | "Sister" | "Sibling" | "Grandfather" | "Grandmother" | "Grandson" | "Granddaughter";
type Person = {
  id: string;
  firstName: string;
  lastName: string;
  maidenName: string;
  birthDate: string;
  deathDate: string;
  photo: string;
  notes: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};
type Tree = { id: string; title: string; ownerOperatorNote: string; createdAt: string; updatedAt: string; memberIds: string[] };
type Relationship = { id: string; treeId: string; fromPersonId: string; toPersonId: string; relationFromTo: RelationshipType; relationToFrom: RelationshipType; notes: string; personAId?: string; personBId?: string; type?: string };
type RootsStore = { people: Person[]; trees: Tree[]; relationships: Relationship[] };
type Screen = "list" | "tree";
type TreeLayoutNode = { person: Person; x: number; y: number; generation: number };
type TreeBranch = { from?: TreeLayoutNode; to: TreeLayoutNode; parents?: TreeLayoutNode[]; jointX?: number; jointY?: number };

const STORE_KEY = "pacin_roots_family_workspace_v1";
const now = () => new Date().toISOString();
const id = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
const emptyPerson = (): Person => ({ id: "", firstName: "", lastName: "", maidenName: "", birthDate: "", deathDate: "", photo: "", notes: "", tags: [], createdAt: now(), updatedAt: now() });
const emptyStore = (): RootsStore => ({ people: [], trees: [], relationships: [] });
function reverseRelation(relation: RelationshipType): RelationshipType { const reverse: Partial<Record<RelationshipType, RelationshipType>> = { Father: "Son", Mother: "Daughter", Parent: "Child", Son: "Father", Daughter: "Mother", Child: "Parent", Spouse: "Spouse", Partner: "Partner", "Ex-Spouse": "Ex-Spouse", Brother: "Brother", Sister: "Sister", Sibling: "Sibling", Grandfather: "Grandson", Grandmother: "Granddaughter", Grandson: "Grandfather", Granddaughter: "Grandmother" }; return reverse[relation] || "Sibling"; }
function normalizeRelationship(raw: Partial<Relationship>): Relationship { const from = raw.fromPersonId || raw.personAId || ""; const to = raw.toPersonId || raw.personBId || ""; const relation = (raw.relationFromTo || (raw.type === "spouse-partner" ? "Spouse" : raw.type === "parent-child" ? "Parent" : "Sibling")) as RelationshipType; return { id: raw.id || id("relationship"), treeId: raw.treeId || "", fromPersonId: from, toPersonId: to, relationFromTo: relation, relationToFrom: raw.relationToFrom || reverseRelation(relation), notes: raw.notes || "", personAId: from, personBId: to, type: raw.type }; }
function readStore(): RootsStore {
  try {
    const value = JSON.parse(localStorage.getItem(STORE_KEY) || "null") as Partial<RootsStore> | null;
    return { people: value?.people || [], trees: value?.trees || [], relationships: (value?.relationships || []).map((relationship) => normalizeRelationship(relationship)) };
  } catch { return emptyStore(); }
}
function saveStore(store: RootsStore) { localStorage.setItem(STORE_KEY, JSON.stringify(store)); }
function fullName(person?: Person) { return person ? `${person.firstName} ${person.lastName}`.trim() || "Unnamed person" : "Unknown person"; }
function surname(person?: Person) { return person?.lastName.trim() || "Unassigned family"; }
function dateRange(person: Person) { return [person.birthDate, person.deathDate].filter(Boolean).join(" – ") || "Dates not recorded"; }
function uniqueValues(values: string[]) { return Array.from(new Set(values)); }
function uniqueCount(values: string[]) { return uniqueValues(values).length; }

export default function PacinRoots() {
  const [, navigate] = useLocation();
  const [store, setStore] = useState<RootsStore>(() => readStore());
  const [screen, setScreen] = useState<Screen>("list");
  const [selectedTreeId, setSelectedTreeId] = useState<string | null>(null);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [treeSearch, setTreeSearch] = useState("");
  const [personSearch, setPersonSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [zoom, setZoom] = useState(1);
  const [modal, setModal] = useState<"new-tree" | "person" | "relationship" | "tree-note" | null>(null);
  const [relatedSheet, setRelatedSheet] = useState(false);
  const [relatedFromId, setRelatedFromId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [editingPersonId, setEditingPersonId] = useState<string | null>(null);
  const [personDraft, setPersonDraft] = useState<Person>(emptyPerson());
  const [treeDraft, setTreeDraft] = useState({ title: "", ownerOperatorNote: "" });
  const [relationshipDraft, setRelationshipDraft] = useState<{ fromPersonId: string; toPersonId: string; relationFromTo: RelationshipType; notes: string }>({ fromPersonId: "", toPersonId: "", relationFromTo: "Parent", notes: "" });
  const [saving, setSaving] = useState(false);
  const actionLock = useRef(0);

  const selectedTree = store.trees.find((tree) => tree.id === selectedTreeId) || null;
  const treePeople = selectedTree ? store.people.filter((person) => selectedTree.memberIds.includes(person.id)) : [];
  const selectedPerson = store.people.find((person) => person.id === selectedPersonId) || null;
  const treeRelationships = selectedTree ? store.relationships.filter((relationship) => relationship.treeId === selectedTree.id) : [];
  const filteredTrees = useMemo(() => store.trees.filter((tree) => tree.title.toLowerCase().includes(treeSearch.toLowerCase())), [store.trees, treeSearch]);
  const searchedPeople = useMemo(() => treePeople.filter((person) => fullName(person).toLowerCase().includes(personSearch.toLowerCase())), [treePeople, personSearch]);
  const personRelationships = (personId: string) => treeRelationships.filter((relationship) => relationship.fromPersonId === personId || relationship.toPersonId === personId);
  const relationText = (relationship: Relationship, personId: string) => { const outgoing = relationship.fromPersonId === personId; const otherId = outgoing ? relationship.toPersonId : relationship.fromPersonId; const other = store.people.find((person) => person.id === otherId); return { label: outgoing ? relationship.relationFromTo : relationship.relationToFrom, person: other }; };
  const branches = useMemo(() => {
    const map = new Map<string, Person[]>();
    searchedPeople.forEach((person) => { const key = surname(person); map.set(key, [...(map.get(key) || []), person]); });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  }, [searchedPeople]);
  const treeLayout = useMemo(() => {
    const parentRelations = treeRelationships.filter((relationship) => ["Parent", "Father", "Mother"].includes(relationship.relationFromTo));
    const parentsByChild = new Map<string, string[]>();
    parentRelations.forEach((relationship) => parentsByChild.set(relationship.toPersonId, [...(parentsByChild.get(relationship.toPersonId) || []), relationship.fromPersonId]));
    const generationMemo = new Map<string, number>();
    const generationOf = (personId: string, stack: string[] = []): number => {
      if (generationMemo.has(personId)) return generationMemo.get(personId) || 0;
      if (stack.includes(personId)) return 0;
      const parents = parentsByChild.get(personId) || [];
      const generation = parents.length ? Math.max(...parents.map((parentId) => generationOf(parentId, [...stack, personId]))) + 1 : 0;
      generationMemo.set(personId, generation);
      return generation;
    };
    const partnerByPerson = new Map<string, string>();
    treeRelationships.filter((relationship) => ["Spouse", "Partner"].includes(relationship.relationFromTo)).forEach((relationship) => {
      partnerByPerson.set(relationship.fromPersonId, relationship.toPersonId);
      partnerByPerson.set(relationship.toPersonId, relationship.fromPersonId);
    });
    const byGeneration = new Map<number, Person[]>();
    searchedPeople.forEach((person) => {
      const generation = generationOf(person.id);
      byGeneration.set(generation, [...(byGeneration.get(generation) || []), person]);
    });
    const levels = Array.from(byGeneration.entries()).sort(([a], [b]) => a - b);
    const maxCount = Math.max(1, ...levels.map(([, people]) => people.length));
    const width = Math.max(760, maxCount * 170 + 120);
    const levelGap = 170;
    const height = Math.max(520, levels.length * levelGap + 170);
    const nodes: TreeLayoutNode[] = [];
    levels.forEach(([generation, people]) => {
      const orderedPeople = [...people].sort((a, b) => {
        if (partnerByPerson.get(a.id) === b.id) return -1;
        if (partnerByPerson.get(b.id) === a.id) return 1;
        return fullName(a).localeCompare(fullName(b), undefined, { sensitivity: "base" });
      });
      const gap = width / (orderedPeople.length + 1);
      orderedPeople.forEach((person, index) => nodes.push({ person, generation, x: gap * (index + 1), y: 86 + generation * levelGap }));
    });
    const nodeById = new Map(nodes.map((node) => [node.person.id, node]));
    const partnerLinks: Array<[TreeLayoutNode, TreeLayoutNode]> = [];
    partnerByPerson.forEach((partnerId, personId) => {
      if (personId >= partnerId) return;
      const first = nodeById.get(personId);
      const second = nodeById.get(partnerId);
      if (first && second) partnerLinks.push([first, second]);
    });
    const parentsByChildNode = new Map<string, TreeLayoutNode[]>();
    parentRelations.forEach((relationship) => {
      const parent = nodeById.get(relationship.fromPersonId);
      const child = nodeById.get(relationship.toPersonId);
      if (!parent || !child) return;
      const current = parentsByChildNode.get(child.person.id) || [];
      if (!current.some((item) => item.person.id === parent.person.id)) parentsByChildNode.set(child.person.id, [...current, parent]);
    });
    const links: TreeBranch[] = [];
    Array.from(parentsByChildNode.entries()).forEach(([childId, parents]) => {
      const to = nodeById.get(childId);
      if (!to || !parents.length) return;
      if (parents.length >= 2) links.push({ to, parents, jointX: parents.reduce((sum, parent) => sum + parent.x, 0) / parents.length, jointY: parents[0].y + 86 });
      else links.push({ from: parents[0], to });
    });
    return { nodes, links, partnerLinks, width, height, nodeById };
  }, [searchedPeople, treeRelationships]);

  const commit = (next: RootsStore, message?: string) => { setStore(next); saveStore(next); if (message) setNotice(message); };
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(() => setNotice(""), 2200); return () => window.clearTimeout(timer); }, [notice]);
  const openTree = (tree: Tree) => { setSelectedTreeId(tree.id); setScreen("tree"); setPersonSearch(""); setNotice(`Opened ${tree.title}.`); };
  const newTree = () => {
    const timestamp = now();
    const tree: Tree = { id: id("tree"), title: treeDraft.title.trim() || "Untitled Family Tree", ownerOperatorNote: treeDraft.ownerOperatorNote, createdAt: timestamp, updatedAt: timestamp, memberIds: [] };
    commit({ ...store, trees: [tree, ...store.trees] }, `${tree.title} created.`);
    setTreeDraft({ title: "", ownerOperatorNote: "" }); setModal(null); openTree(tree);
  };
  const updateTree = (patch: Partial<Tree>) => { if (!selectedTree) return; const nextTree = { ...selectedTree, ...patch, updatedAt: now() }; commit({ ...store, trees: store.trees.map((tree) => tree.id === selectedTree.id ? nextTree : tree) }); setNotice("Tree saved on this device."); };
  const duplicateTree = (tree: Tree) => { const copy: Tree = { ...tree, id: id("tree"), title: `${tree.title} — Copy`, createdAt: now(), updatedAt: now(), memberIds: [...tree.memberIds] }; commit({ ...store, trees: [copy, ...store.trees] }, `Duplicated ${tree.title}.`); };
  const deleteTree = (tree: Tree) => { void pacinConfirm(`Delete “${tree.title}” from this device? People remain available in other trees. This cannot be undone.`, "Delete this tree?").then((accepted) => { if (!accepted) return; const next = { ...store, trees: store.trees.filter((item) => item.id !== tree.id), relationships: store.relationships.filter((relationship) => relationship.treeId !== tree.id) }; commit(next, "Tree deleted from this device."); if (selectedTreeId === tree.id) { setSelectedTreeId(null); setScreen("list"); } }); };
  const startPerson = (person?: Person) => { if (Date.now() - actionLock.current < 500) return; actionLock.current = Date.now(); setRelatedSheet(false); setFormError(""); setEditingPersonId(person?.id || null); setPersonDraft(person ? { ...person } : emptyPerson()); setModal("person"); };
  const startRelated = (relation: RelationshipType) => { if (!selectedPerson || Date.now() - actionLock.current < 500) return; actionLock.current = Date.now(); setRelatedFromId(selectedPerson.id); setEditingPersonId(null); setFormError(""); setPersonDraft({ ...emptyPerson(), lastName: selectedPerson.lastName }); setRelationshipDraft({ fromPersonId: relation === "Child" ? "" : selectedPerson.id, toPersonId: relation === "Child" ? selectedPerson.id : "", relationFromTo: relation, notes: "" }); setRelatedSheet(false); setModal("person"); };
  const savePerson = async () => {
    if (saving) return;
    if (!selectedTree || !personDraft.firstName.trim()) { setFormError("First name required"); return; }
    if (!personDraft.lastName.trim()) { setFormError("Last name required"); return; }
    setFormError(""); setSaving(true);
    try {
      await Promise.race([new Promise<void>((resolve) => window.setTimeout(resolve, 0)), new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error("timeout")), 3000))]);
      const duplicate = store.people.find((person) => person.id !== editingPersonId && fullName(person).toLowerCase() === fullName(personDraft).toLowerCase() && person.birthDate === personDraft.birthDate);
      if (!editingPersonId && duplicate && !(await pacinConfirm(`Use existing person ${fullName(duplicate)} in this tree?`, "Use existing person?", "Use person"))) return;
      const person = duplicate && !editingPersonId ? duplicate : { ...personDraft, id: editingPersonId || id("person"), updatedAt: now() };
      const people = duplicate && !editingPersonId ? store.people : editingPersonId ? store.people.map((item) => item.id === person.id ? person : item) : [...store.people, person];
      const nextTree = { ...selectedTree, memberIds: uniqueValues([...selectedTree.memberIds, person.id]), updatedAt: now() };
      let relationships = store.relationships;
      if (relatedFromId && !editingPersonId) {
        const from = relationshipDraft.relationFromTo === "Child" ? person.id : relatedFromId;
        const to = relationshipDraft.relationFromTo === "Child" ? relatedFromId : person.id;
        const relation: Relationship = { id: id("relationship"), treeId: selectedTree.id, fromPersonId: from, toPersonId: to, relationFromTo: relationshipDraft.relationFromTo, relationToFrom: reverseRelation(relationshipDraft.relationFromTo), notes: relationshipDraft.notes, personAId: from, personBId: to };
        relationships = [...store.relationships, relation];
      }
      commit({ ...store, people, relationships, trees: store.trees.map((tree) => tree.id === selectedTree.id ? nextTree : tree) }, relatedFromId ? `Added ${fullName(person)} as ${relationshipDraft.relationFromTo} of ${fullName(selectedPerson || undefined)}.` : `${fullName(person)} saved.`);
      setModal(null); setRelatedFromId(null); setSelectedPersonId(person.id);
    } catch { setFormError("Save failed — check storage, try again"); }
    finally { setSaving(false); }
  };
  const removeFromTree = (person: Person) => { if (!selectedTree) return; void pacinConfirm(`Remove ${fullName(person)} from this tree only? This cannot be undone.`, "Remove from this tree?").then((accepted) => { if (!accepted) return; const nextTree = { ...selectedTree, memberIds: selectedTree.memberIds.filter((memberId) => memberId !== person.id), updatedAt: now() }; commit({ ...store, trees: store.trees.map((tree) => tree.id === selectedTree.id ? nextTree : tree), relationships: store.relationships.filter((relationship) => relationship.treeId !== selectedTree.id || (relationship.personAId !== person.id && relationship.personBId !== person.id)) }, `${fullName(person)} removed from this tree.`); setSelectedPersonId(null); }); };
  const deletePersonGlobally = (person: Person) => { void pacinConfirm(`Remove ${fullName(person)} from all trees and the shared people table? This cannot be undone.`, "Remove this person?").then((accepted) => { if (!accepted) return; commit({ people: store.people.filter((item) => item.id !== person.id), trees: store.trees.map((tree) => ({ ...tree, memberIds: tree.memberIds.filter((memberId) => memberId !== person.id) })), relationships: store.relationships.filter((relationship) => relationship.personAId !== person.id && relationship.personBId !== person.id) }, `${fullName(person)} removed from all trees.`); setSelectedPersonId(null); }); };
  const addRelationship = async () => {
    if (!selectedTree || !relationshipDraft.fromPersonId || !relationshipDraft.toPersonId || relationshipDraft.fromPersonId === relationshipDraft.toPersonId) { setNotice("Choose two different people."); return; }
    const a = store.people.find((person) => person.id === relationshipDraft.fromPersonId); const b = store.people.find((person) => person.id === relationshipDraft.toPersonId);
    if (["Parent", "Father", "Mother"].includes(relationshipDraft.relationFromTo) && a?.birthDate && b?.birthDate && new Date(a.birthDate) > new Date(b.birthDate) && !(await pacinConfirm("The selected parent is younger than the child. Save anyway?", "Check relationship dates", "Save anyway"))) return;
    const relationship: Relationship = { id: id("relationship"), treeId: selectedTree.id, fromPersonId: relationshipDraft.fromPersonId, toPersonId: relationshipDraft.toPersonId, relationFromTo: relationshipDraft.relationFromTo, relationToFrom: reverseRelation(relationshipDraft.relationFromTo), notes: relationshipDraft.notes };
    commit({ ...store, relationships: [...store.relationships, relationship], trees: store.trees.map((tree) => tree.id === selectedTree.id ? { ...tree, updatedAt: now() } : tree) }, "Relationship saved in both directions."); setModal(null);
  };
  const exportTreeData = (tree: Tree) => { const people = store.people.filter((person) => tree.memberIds.includes(person.id)); const relationships = store.relationships.filter((relationship) => relationship.treeId === tree.id); const payload = { version: 1, exportedAt: now(), tree, people, relationships }; const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })); link.download = `${tree.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.json`; link.click(); URL.revokeObjectURL(link.href); setNotice("JSON backup exported."); };
  const exportJson = () => { if (selectedTree) exportTreeData(selectedTree); };
  const printTree = () => { window.print(); setNotice("Print view opened. Use the browser dialog to save as PDF."); };
  const updatePhoto = (event: ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setPersonDraft((draft) => ({ ...draft, photo: String(reader.result || "") })); reader.readAsDataURL(file); };
  const toggleBranch = (branch: string) => setCollapsed((current) => current.includes(branch) ? current.filter((item) => item !== branch) : [...current, branch]);
  const relationshipLabel = (personId: string) => personRelationships(personId).map((relationship) => { const item = relationText(relationship, personId); return `${item.label} · ${fullName(item.person)}`; }).join(" · ");

  return <main className="roots-family-shell">
    <header className="roots-family-header"><button type="button" onClick={() => screen === "tree" ? setScreen("list") : navigate("/")}><ArrowLeft size={16} /> {screen === "tree" ? "My Trees" : "Back to Main"}</button><img src={PACINROOTS_LOGO} alt="PacinPlay" /><div className="roots-family-brand-lockup"><small>OPERATOR FAMILY-TREE BUILDER · LOCAL DATA</small><h1>PacinRoots</h1></div><span className="roots-family-header-count"><Users size={15} /> {store.people.length} people · {store.trees.length} trees</span></header>
    {notice && <div className="roots-family-notice" role="status">{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={14} /></button></div>}
    {screen === "list" ? <section className="roots-family-list-screen"><div className="roots-family-hero"><div><span className="roots-family-eyebrow">WORK TOOL · REAL DATA</span><h2>Build living family trees for families and clients.</h2><p>People are stored once and can appear in many trees. Your notes and data stay on this device.</p></div><button type="button" className="roots-primary" onClick={() => setModal("new-tree")}><Plus size={17} /> NEW TREE</button></div><div className="roots-family-toolbar"><label><Search size={17} /><input value={treeSearch} onChange={(event) => setTreeSearch(event.target.value)} placeholder="Search trees" aria-label="Search trees" /></label><span>{filteredTrees.length} trees</span></div>{filteredTrees.length === 0 ? <div className="roots-family-empty"><GitBranch size={38} /><h3>This tree list is empty</h3><p>Create your first client or family tree to begin.</p><button type="button" className="roots-primary" onClick={() => setModal("new-tree")}><Plus size={16} /> CREATE TREE</button></div> : <div className="roots-tree-card-grid">{filteredTrees.map((tree) => <article className="roots-tree-card" key={tree.id}><div className="roots-tree-card-art"><GitBranch size={42} /><span>{tree.memberIds.length} people</span></div><div className="roots-tree-card-copy"><h3>{tree.title}</h3><p>{uniqueCount(store.people.filter((person) => tree.memberIds.includes(person.id)).map((person: Person) => surname(person)))} family names · Edited {new Date(tree.updatedAt).toLocaleDateString()}</p><small>{tree.ownerOperatorNote || "No private operator note yet."}</small></div><div className="roots-tree-card-actions"><button type="button" onClick={() => openTree(tree)}>OPEN</button><button type="button" onClick={() => duplicateTree(tree)} aria-label={`Duplicate ${tree.title}`}><Copy size={15} /></button><button type="button" onClick={() => exportTreeData(tree)} aria-label={`Export ${tree.title}`}><Download size={15} /></button><button type="button" onClick={() => deleteTree(tree)} aria-label={`Delete ${tree.title}`}><Trash2 size={15} /></button></div></article>)}</div>}</section> : selectedTree && <section className="roots-family-tree-screen"><div className="roots-family-tree-toolbar"><div><span className="roots-family-breadcrumb">PacinRoots › {selectedTree.title} › Tree</span><span className="roots-family-eyebrow">LIVING TREE</span><h2>{selectedTree.title}</h2><p>{treePeople.length} people · {uniqueCount(treePeople.map((person: Person) => surname(person)))} family names · {treeRelationships.length} relationships</p></div><div className="roots-family-tree-actions"><button type="button" onClick={() => startPerson()}><Plus size={15} /> ADD PERSON</button><button type="button" onClick={() => { setRelationshipDraft({ fromPersonId: treePeople[0]?.id || "", toPersonId: treePeople[1]?.id || "", relationFromTo: "Parent", notes: "" }); setModal("relationship"); }}><GitBranch size={15} /> ADD RELATIONSHIP</button><button type="button" onClick={() => setCollapsed([])}>EXPAND ALL</button><button type="button" onClick={() => setCollapsed(["__all__"])}>COLLAPSE ALL</button><button type="button" onClick={() => setZoom(1)}><Maximize2 size={15} /> FIT</button></div></div><div className="roots-family-legend">{branches.map(([branch]) => <span key={branch}><i /> {branch}</span>)}</div><div className="roots-family-canvas roots-tree-canvas">
              <div className="roots-canvas-title"><span><i /> {selectedTree.title}</span><small>{treePeople.length} people</small></div>
              <div className="roots-family-canvas-controls"><button type="button" onClick={() => setZoom((value) => Math.min(1.3, value + .1))} aria-label="Zoom in"><ZoomIn size={16} /></button><button type="button" onClick={() => setZoom((value) => Math.max(.7, value - .1))} aria-label="Zoom out"><ZoomOut size={16} /></button></div>
              {treePeople.length === 0 ? <div className="roots-family-empty"><GitBranch size={42} /><h3>This tree is empty — Add your first person</h3><button type="button" className="roots-primary" onClick={() => startPerson()}><Plus size={16} /> ADD FIRST PERSON</button></div> : <div className="roots-real-tree" style={{ width: `${treeLayout.width}px`, height: `${treeLayout.height}px`, transform: `scale(${zoom})` }}>
                <svg className="roots-tree-branches" viewBox={`0 0 ${treeLayout.width} ${treeLayout.height}`} role="img" aria-label={`${selectedTree.title} family tree`}>
                  <path className="roots-tree-trunk" d={`M ${treeLayout.width / 2} ${treeLayout.height - 8} C ${treeLayout.width / 2 - 12} ${treeLayout.height - 110}, ${treeLayout.width / 2 + 15} ${treeLayout.height - 165}, ${treeLayout.width / 2} ${treeLayout.height - 215}`} />
                  {treeLayout.nodes.filter((node) => node.generation === 0).map((node) => <path key={`root-limb-${node.person.id}`} className="roots-tree-limb" d={`M ${treeLayout.width / 2} ${treeLayout.height - 215} C ${treeLayout.width / 2} ${treeLayout.height - 285}, ${node.x} ${node.y + 105}, ${node.x} ${node.y + 38}`} />)}
                  {treeLayout.partnerLinks.map(([first, second]) => <g key={`partner-${first.person.id}-${second.person.id}`}><path className="roots-partner-link" d={`M ${first.x} ${first.y + 10} C ${(first.x + second.x) / 2} ${first.y - 18}, ${(first.x + second.x) / 2} ${second.y - 18}, ${second.x} ${second.y + 10}`} /><text className="roots-partner-heart" x={(first.x + second.x) / 2} y={first.y - 8} textAnchor="middle">♥</text></g>)}
                  {treeLayout.links.map((branch) => branch.from ? <path key={`${branch.from.person.id}-${branch.to.person.id}`} className="roots-tree-limb" d={`M ${branch.from.x} ${branch.from.y + 38} C ${branch.from.x} ${branch.from.y + 100}, ${branch.to.x} ${branch.to.y - 100}, ${branch.to.x} ${branch.to.y - 22}`} /> : <path key={`joint-${branch.to.person.id}`} className="roots-tree-limb" d={`M ${branch.jointX} ${branch.jointY ? branch.jointY - 48 : branch.to.y - 100} C ${branch.jointX} ${branch.jointY}, ${branch.to.x} ${branch.jointY}, ${branch.to.x} ${branch.to.y - 22}`} />)}
                  {treeLayout.nodes.map((node) => <path key={`twig-${node.person.id}`} className="roots-tree-twig" d={`M ${node.x} ${node.y + 18} C ${node.x} ${node.y + 30}, ${node.x} ${node.y + 35}, ${node.x} ${node.y + 44}`} />)}
                </svg>
                <div className="roots-tree-ground"><strong>{selectedTree.title}</strong><small>Family tree</small></div>
                {treeLayout.nodes.filter((node) => !collapsed.includes("__all__") || node.generation === 0).map((node) => <button type="button" className={`roots-real-leaf roots-generation-${node.generation}`} key={node.person.id} style={{ left: `${node.x}px`, top: `${node.y}px` }} onClick={() => setSelectedPersonId(node.person.id)} title={`Open ${fullName(node.person)}`}>
                  <span className="roots-leaf-stem-dot">{node.person.firstName.slice(0, 1).toUpperCase()}</span><strong>{node.person.firstName}<br />{node.person.lastName}</strong><small>{node.generation === 0 ? "Family line" : "Family member"}</small>
                </button>)}
                {collapsed.includes("__all__") && treeLayout.nodes.some((node) => node.generation > 0) && <button type="button" className="roots-hidden-buds" onClick={() => setCollapsed([])}>＋ {treeLayout.nodes.filter((node) => node.generation > 0).length} hidden leaves · EXPAND</button>}
              </div>}
            </div><div className="roots-family-tree-footer"><button type="button" onClick={() => setModal("tree-note")}><Pencil size={15} /> PRIVATE TREE NOTES</button><button type="button" onClick={exportJson}><Download size={15} /> EXPORT JSON</button><button type="button" onClick={printTree}><FileText size={15} /> PRINT / SAVE PDF</button></div><label className="roots-family-person-search"><Search size={16} /><input value={personSearch} onChange={(event) => setPersonSearch(event.target.value)} placeholder="Search person in this tree" /></label></section>}
    {selectedPerson && <div className="roots-family-person-drawer" role="dialog" aria-modal="true"><div className="roots-person-drawer-header"><button type="button" onClick={() => setSelectedPersonId(null)}><ArrowLeft size={16} /> PERSON CARD</button><button type="button" className="roots-drawer-close" onClick={() => setSelectedPersonId(null)} aria-label="Close person card"><X /></button></div><span className="roots-family-eyebrow">PERSON CARD</span><div className="roots-drawer-avatar">{selectedPerson.photo ? <img src={selectedPerson.photo} alt="PacinPlay" /> : selectedPerson.firstName.slice(0, 1).toUpperCase()}</div><h2>{fullName(selectedPerson)}</h2><p>{dateRange(selectedPerson)}</p><p>Family name: <b>{surname(selectedPerson)}</b></p>{selectedPerson.notes && <blockquote>{selectedPerson.notes}</blockquote>}<section className="roots-person-relationships"><h3>RELATIONSHIPS</h3>{personRelationships(selectedPerson.id).length ? personRelationships(selectedPerson.id).map((relationship) => { const item = relationText(relationship, selectedPerson.id); return <button type="button" key={relationship.id} onClick={() => item.person && setSelectedPersonId(item.person.id)}><b>{item.label} of:</b> {fullName(item.person)}</button>; }) : <p>No relationships yet — tap + ADD RELATED.</p>}</section><section className="roots-mini-tree"><h3>LIVE TREE — {selectedTree?.title.toUpperCase()}</h3><div className="roots-mini-tree-trunk"><strong>{selectedTree?.title}</strong>{treePeople.slice(0, 8).map((person) => <button type="button" key={person.id} className={person.id === selectedPerson.id ? "is-current" : ""} onClick={() => setSelectedPersonId(person.id)}>{person.id === selectedPerson.id ? "● " : "└─ "}{fullName(person)}</button>)}</div><button type="button" className="roots-mini-tree-open" onClick={() => setSelectedPersonId(null)}>OPEN FULL TREE →</button></section><div className="roots-drawer-actions"><button type="button" onClick={() => startPerson(selectedPerson)}><Pencil size={15} /> EDIT</button><button type="button" onClick={() => setRelatedSheet(true)}><Plus size={15} /> ADD RELATED</button><button type="button" onClick={() => removeFromTree(selectedPerson)}>REMOVE FROM THIS TREE</button><button type="button" onClick={() => deletePersonGlobally(selectedPerson)} className="roots-danger">REMOVE FROM ALL TREES</button></div><small>Also appears in: {store.trees.filter((tree) => tree.memberIds.includes(selectedPerson.id)).map((tree) => tree.title).join(", ") || "No other trees"}</small></div>}
    {relatedSheet && selectedPerson && <div className="roots-related-sheet-backdrop" role="dialog" aria-modal="true"><section className="roots-related-sheet"><button type="button" className="roots-drawer-close" onClick={() => setRelatedSheet(false)} aria-label="Close related choices"><X /></button><span className="roots-family-eyebrow">ADD RELATED PERSON</span><h2>Connect to {fullName(selectedPerson)}</h2><p>Choose the relationship to create, then complete the person card.</p><div className="roots-related-choice-grid"><button type="button" onClick={() => startRelated("Child")}>＋ ADD PARENT</button><button type="button" onClick={() => startRelated("Parent")}>＋ ADD CHILD</button><button type="button" onClick={() => startRelated("Spouse")}>♡ ADD SPOUSE / PARTNER</button><button type="button" onClick={() => startRelated("Sibling")}>＋ ADD SIBLING</button></div></section></div>}
    {modal === "new-tree" && <div className="roots-family-modal"><section><button type="button" className="roots-drawer-close" onClick={() => setModal(null)}><X /></button><h2>New family tree</h2><label>Tree title *<input autoFocus value={treeDraft.title} onChange={(event) => setTreeDraft({ ...treeDraft, title: event.target.value })} placeholder="Smith Family — Client Johnson" /></label><label>Private operator note<textarea value={treeDraft.ownerOperatorNote} onChange={(event) => setTreeDraft({ ...treeDraft, ownerOperatorNote: event.target.value })} placeholder="Internal note — not shown in Print View" /></label><button type="button" className="roots-primary" onClick={newTree}>CREATE TREE</button></section></div>}
    {modal === "person" && <div className="roots-family-modal"><section><button type="button" className="roots-drawer-close" onClick={() => setModal(null)}><X /></button><h2>{editingPersonId ? "Edit person" : relatedFromId ? `Add related person` : "Add person"}</h2>{relatedFromId && selectedPerson && <p className="roots-related-context">Adding a {relationshipDraft.relationFromTo} of {fullName(selectedPerson)}. Relationship is locked.</p>}{formError && <p className="roots-form-error" role="alert">{formError}</p>}<div className="roots-person-form-grid"><label>First name *<input value={personDraft.firstName} onChange={(event) => setPersonDraft({ ...personDraft, firstName: event.target.value })} /></label><label>Last name *<input value={personDraft.lastName} onChange={(event) => setPersonDraft({ ...personDraft, lastName: event.target.value })} /></label><label>Maiden name<input value={personDraft.maidenName} onChange={(event) => setPersonDraft({ ...personDraft, maidenName: event.target.value })} /></label><label>Birth date<input type="date" value={personDraft.birthDate} onChange={(event) => setPersonDraft({ ...personDraft, birthDate: event.target.value })} /></label><label>Death date<input type="date" value={personDraft.deathDate} onChange={(event) => setPersonDraft({ ...personDraft, deathDate: event.target.value })} /></label><label>Photo<input type="file" accept="image/*" onChange={updatePhoto} /></label></div><label>Notes<textarea value={personDraft.notes} onChange={(event) => setPersonDraft({ ...personDraft, notes: event.target.value })} placeholder="Private operator notes about this person" /></label><div className="roots-modal-buttons"><button type="button" className="roots-primary" onClick={() => void savePerson()} disabled={saving}>{saving ? "SAVING…" : "SAVE PERSON"}</button><button type="button" onClick={() => setModal(null)}>CANCEL</button></div></section></div>}
    {modal === "relationship" && <div className="roots-family-modal"><section><button type="button" className="roots-drawer-close" onClick={() => setModal(null)}><X /></button><h2>Add relationship</h2><label>FROM — Person<select value={relationshipDraft.fromPersonId} onChange={(event) => setRelationshipDraft({ ...relationshipDraft, fromPersonId: event.target.value })}>{treePeople.map((person) => <option key={person.id} value={person.id}>{fullName(person)}</option>)}</select></label><label>FROM is the…<select value={relationshipDraft.relationFromTo} onChange={(event) => setRelationshipDraft({ ...relationshipDraft, relationFromTo: event.target.value as RelationshipType })}>{["Father","Mother","Parent","Son","Daughter","Child","Spouse","Partner","Brother","Sister","Sibling","Grandfather","Grandmother","Grandson","Granddaughter"].map((value) => <option key={value}>{value}</option>)}</select></label><label>TO — Person<select value={relationshipDraft.toPersonId} onChange={(event) => setRelationshipDraft({ ...relationshipDraft, toPersonId: event.target.value })}>{treePeople.map((person) => <option key={person.id} value={person.id}>{fullName(person)}</option>)}</select></label><label>Notes<textarea value={relationshipDraft.notes} onChange={(event) => setRelationshipDraft({ ...relationshipDraft, notes: event.target.value })} placeholder="Married 2001, Adopted…" /></label><button type="button" className="roots-primary" onClick={addRelationship}>SAVE RELATIONSHIP</button></section></div>}
    {modal === "tree-note" && <div className="roots-family-modal"><section><button type="button" className="roots-drawer-close" onClick={() => setModal(null)}><X /></button><h2>Private tree notes</h2><textarea value={selectedTree?.ownerOperatorNote || ""} onChange={(event) => selectedTree && updateTree({ ownerOperatorNote: event.target.value })} placeholder="Operator-only notes" /><button type="button" className="roots-primary" onClick={() => setModal(null)}>DONE</button></section></div>}
  </main>;
}

export const PacinRootsConfig = { id: "pacinRoots", name: "PacinRoots", sector: "Work & Family Records", description: "A local-first operator family-tree builder for client and family records.", icon: PACINROOTS_LOGO } as const;
