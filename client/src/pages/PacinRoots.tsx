import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import { ArrowLeft, ChevronDown, ChevronRight, Copy, Download, FileText, GitBranch, Maximize2, Pencil, Plus, Search, Trash2, Users, X, ZoomIn, ZoomOut } from "lucide-react";
import { useLocation } from "wouter";
import { PACINROOTS_LOGO } from "@/const";

type RelationshipType = "parent-child" | "spouse-partner" | "sibling";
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
type Relationship = { id: string; treeId: string; personAId: string; personBId: string; type: RelationshipType };
type RootsStore = { people: Person[]; trees: Tree[]; relationships: Relationship[] };
type Screen = "list" | "tree";

const STORE_KEY = "pacin_roots_family_workspace_v1";
const now = () => new Date().toISOString();
const id = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
const emptyPerson = (): Person => ({ id: "", firstName: "", lastName: "", maidenName: "", birthDate: "", deathDate: "", photo: "", notes: "", tags: [], createdAt: now(), updatedAt: now() });
const emptyStore = (): RootsStore => ({ people: [], trees: [], relationships: [] });
function readStore(): RootsStore {
  try {
    const value = JSON.parse(localStorage.getItem(STORE_KEY) || "null") as Partial<RootsStore> | null;
    return { people: value?.people || [], trees: value?.trees || [], relationships: value?.relationships || [] };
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
  const [relationshipDraft, setRelationshipDraft] = useState<{ personAId: string; personBId: string; type: RelationshipType }>({ personAId: "", personBId: "", type: "parent-child" });

  const selectedTree = store.trees.find((tree) => tree.id === selectedTreeId) || null;
  const treePeople = selectedTree ? store.people.filter((person) => selectedTree.memberIds.includes(person.id)) : [];
  const selectedPerson = store.people.find((person) => person.id === selectedPersonId) || null;
  const treeRelationships = selectedTree ? store.relationships.filter((relationship) => relationship.treeId === selectedTree.id) : [];
  const filteredTrees = useMemo(() => store.trees.filter((tree) => tree.title.toLowerCase().includes(treeSearch.toLowerCase())), [store.trees, treeSearch]);
  const searchedPeople = useMemo(() => treePeople.filter((person) => fullName(person).toLowerCase().includes(personSearch.toLowerCase())), [treePeople, personSearch]);
  const branches = useMemo(() => {
    const map = new Map<string, Person[]>();
    searchedPeople.forEach((person) => { const key = surname(person); map.set(key, [...(map.get(key) || []), person]); });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  }, [searchedPeople]);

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
  const deleteTree = (tree: Tree) => { if (!window.confirm(`Delete “${tree.title}” from this device? People remain available in other trees.`)) return; const next = { ...store, trees: store.trees.filter((item) => item.id !== tree.id), relationships: store.relationships.filter((relationship) => relationship.treeId !== tree.id) }; commit(next, "Tree deleted from this device."); if (selectedTreeId === tree.id) { setSelectedTreeId(null); setScreen("list"); } };
  const startPerson = (person?: Person) => { setRelatedFromId(null); setFormError(""); setEditingPersonId(person?.id || null); setPersonDraft(person ? { ...person } : emptyPerson()); setModal("person"); };
  const startRelated = (type: RelationshipType) => { if (!selectedPerson) return; setRelatedFromId(selectedPerson.id); setEditingPersonId(null); setFormError(""); setPersonDraft({ ...emptyPerson(), lastName: selectedPerson.lastName }); setRelationshipDraft({ personAId: selectedPerson.id, personBId: "", type }); setRelatedSheet(false); setModal("person"); };
  const savePerson = () => {
    if (!selectedTree || !personDraft.firstName.trim()) { setFormError("First name required"); return; }
    if (!personDraft.lastName.trim()) { setFormError("Last name required"); return; }
    setFormError("");
    const duplicate = store.people.find((person) => person.id !== editingPersonId && fullName(person).toLowerCase() === fullName(personDraft).toLowerCase() && person.birthDate === personDraft.birthDate);
    if (!editingPersonId && duplicate && !window.confirm(`Use existing person ${fullName(duplicate)} in this tree?`)) return;
    if (!editingPersonId && duplicate) {
      const nextTree = { ...selectedTree, memberIds: uniqueValues([...selectedTree.memberIds, duplicate.id]), updatedAt: now() };
      commit({ ...store, trees: store.trees.map((tree) => tree.id === selectedTree.id ? nextTree : tree) }, `${fullName(duplicate)} added from the shared people table.`); setModal(null); return;
    }
    const person = { ...personDraft, id: editingPersonId || id("person"), updatedAt: now() };
    const people = editingPersonId ? store.people.map((item) => item.id === person.id ? person : item) : [...store.people, person];
    const nextTree = { ...selectedTree, memberIds: uniqueValues([...selectedTree.memberIds, person.id]), updatedAt: now() };
    const relationship = relatedFromId && !editingPersonId ? { id: id("relationship"), treeId: selectedTree.id, personAId: relatedFromId, personBId: person.id, type: relationshipDraft.type } : null;
    const relationships = relationship ? [...store.relationships, relationship] : store.relationships;
    const relationWord = relationshipDraft.type === "parent-child" ? "Child" : relationshipDraft.type === "spouse-partner" ? "Spouse / Partner" : "Sibling";
    commit({ ...store, people, relationships, trees: store.trees.map((tree) => tree.id === selectedTree.id ? nextTree : tree) }, relatedFromId ? `Added ${fullName(person)} as ${relationWord} of ${fullName(selectedPerson || undefined)}.` : `${fullName(person)} saved.`); setModal(null); setRelatedFromId(null); setSelectedPersonId(person.id);
  };
  const removeFromTree = (person: Person) => { if (!selectedTree || !window.confirm(`Remove ${fullName(person)} from this tree only?`)) return; const nextTree = { ...selectedTree, memberIds: selectedTree.memberIds.filter((memberId) => memberId !== person.id), updatedAt: now() }; commit({ ...store, trees: store.trees.map((tree) => tree.id === selectedTree.id ? nextTree : tree), relationships: store.relationships.filter((relationship) => relationship.treeId !== selectedTree.id || (relationship.personAId !== person.id && relationship.personBId !== person.id)) }, `${fullName(person)} removed from this tree.`); setSelectedPersonId(null); };
  const deletePersonGlobally = (person: Person) => { if (!window.confirm(`Remove ${fullName(person)} from all trees and the shared people table?`)) return; commit({ people: store.people.filter((item) => item.id !== person.id), trees: store.trees.map((tree) => ({ ...tree, memberIds: tree.memberIds.filter((memberId) => memberId !== person.id) })), relationships: store.relationships.filter((relationship) => relationship.personAId !== person.id && relationship.personBId !== person.id) }, `${fullName(person)} removed from all trees.`); setSelectedPersonId(null); };
  const addRelationship = () => {
    if (!selectedTree || !relationshipDraft.personAId || !relationshipDraft.personBId || relationshipDraft.personAId === relationshipDraft.personBId) { setNotice("Choose two different people."); return; }
    const a = store.people.find((person) => person.id === relationshipDraft.personAId); const b = store.people.find((person) => person.id === relationshipDraft.personBId);
    if (relationshipDraft.type === "parent-child" && a?.birthDate && b?.birthDate && new Date(a.birthDate) > new Date(b.birthDate)) { if (!window.confirm("The selected parent is younger than the child. Save anyway?")) return; }
    const relationship: Relationship = { id: id("relationship"), treeId: selectedTree.id, ...relationshipDraft };
    commit({ ...store, relationships: [...store.relationships, relationship], trees: store.trees.map((tree) => tree.id === selectedTree.id ? { ...tree, updatedAt: now() } : tree) }, "Relationship added."); setModal(null);
  };
  const exportTreeData = (tree: Tree) => { const people = store.people.filter((person) => tree.memberIds.includes(person.id)); const relationships = store.relationships.filter((relationship) => relationship.treeId === tree.id); const payload = { version: 1, exportedAt: now(), tree, people, relationships }; const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })); link.download = `${tree.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.json`; link.click(); URL.revokeObjectURL(link.href); setNotice("JSON backup exported."); };
  const exportJson = () => { if (selectedTree) exportTreeData(selectedTree); };
  const printTree = () => { window.print(); setNotice("Print view opened. Use the browser dialog to save as PDF."); };
  const updatePhoto = (event: ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setPersonDraft((draft) => ({ ...draft, photo: String(reader.result || "") })); reader.readAsDataURL(file); };
  const toggleBranch = (branch: string) => setCollapsed((current) => current.includes(branch) ? current.filter((item) => item !== branch) : [...current, branch]);
  const relationshipLabel = (personId: string) => treeRelationships.filter((relationship) => relationship.personAId === personId || relationship.personBId === personId).map((relationship) => relationship.type.replace("-", " ")).join(" · ");

  return <main className="roots-family-shell">
    <header className="roots-family-header"><button type="button" onClick={() => screen === "tree" ? setScreen("list") : navigate("/")}><ArrowLeft size={16} /> {screen === "tree" ? "My Trees" : "Back to Main"}</button><img src={PACINROOTS_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><small>OPERATOR FAMILY-TREE BUILDER · LOCAL DATA</small><h1>PacinRoots</h1></div><span className="roots-family-header-count"><Users size={15} /> {store.people.length} people · {store.trees.length} trees</span></header>
    {notice && <div className="roots-family-notice" role="status">{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={14} /></button></div>}
    {screen === "list" ? <section className="roots-family-list-screen"><div className="roots-family-hero"><div><span className="roots-family-eyebrow">WORK TOOL · REAL DATA</span><h2>Build living family trees for families and clients.</h2><p>People are stored once and can appear in many trees. Your notes and data stay on this device.</p></div><button type="button" className="roots-primary" onClick={() => setModal("new-tree")}><Plus size={17} /> NEW TREE</button></div><div className="roots-family-toolbar"><label><Search size={17} /><input value={treeSearch} onChange={(event) => setTreeSearch(event.target.value)} placeholder="Search trees" aria-label="Search trees" /></label><span>{filteredTrees.length} trees</span></div>{filteredTrees.length === 0 ? <div className="roots-family-empty"><GitBranch size={38} /><h3>This tree list is empty</h3><p>Create your first client or family tree to begin.</p><button type="button" className="roots-primary" onClick={() => setModal("new-tree")}><Plus size={16} /> CREATE TREE</button></div> : <div className="roots-tree-card-grid">{filteredTrees.map((tree) => <article className="roots-tree-card" key={tree.id}><div className="roots-tree-card-art"><GitBranch size={42} /><span>{tree.memberIds.length} people</span></div><div className="roots-tree-card-copy"><h3>{tree.title}</h3><p>{uniqueCount(store.people.filter((person) => tree.memberIds.includes(person.id)).map((person: Person) => surname(person)))} family names · Edited {new Date(tree.updatedAt).toLocaleDateString()}</p><small>{tree.ownerOperatorNote || "No private operator note yet."}</small></div><div className="roots-tree-card-actions"><button type="button" onClick={() => openTree(tree)}>OPEN</button><button type="button" onClick={() => duplicateTree(tree)} aria-label={`Duplicate ${tree.title}`}><Copy size={15} /></button><button type="button" onClick={() => exportTreeData(tree)} aria-label={`Export ${tree.title}`}><Download size={15} /></button><button type="button" onClick={() => deleteTree(tree)} aria-label={`Delete ${tree.title}`}><Trash2 size={15} /></button></div></article>)}</div>}</section> : selectedTree && <section className="roots-family-tree-screen"><div className="roots-family-tree-toolbar"><div><span className="roots-family-breadcrumb">PacinRoots › {selectedTree.title} › Tree</span><span className="roots-family-eyebrow">LIVING TREE</span><h2>{selectedTree.title}</h2><p>{treePeople.length} people · {uniqueCount(treePeople.map((person: Person) => surname(person)))} family names · {treeRelationships.length} relationships</p></div><div className="roots-family-tree-actions"><button type="button" onClick={() => startPerson()}><Plus size={15} /> ADD PERSON</button><button type="button" onClick={() => { setRelationshipDraft({ personAId: treePeople[0]?.id || "", personBId: treePeople[1]?.id || "", type: "parent-child" }); setModal("relationship"); }}><GitBranch size={15} /> ADD RELATIONSHIP</button><button type="button" onClick={() => setCollapsed([])}>EXPAND ALL</button><button type="button" onClick={() => setCollapsed(branches.map(([branch]) => branch))}>COLLAPSE ALL</button><button type="button" onClick={() => setZoom(1)}><Maximize2 size={15} /> FIT</button></div></div><div className="roots-family-legend">{branches.map(([branch]) => <span key={branch}><i /> {branch}</span>)}</div><div className="roots-family-canvas"><div className="roots-family-canvas-controls"><button type="button" onClick={() => setZoom((value) => Math.min(1.3, value + .1))} aria-label="Zoom in"><ZoomIn size={16} /></button><button type="button" onClick={() => setZoom((value) => Math.max(.7, value - .1))} aria-label="Zoom out"><ZoomOut size={16} /></button></div>{treePeople.length === 0 ? <div className="roots-family-empty"><GitBranch size={42} /><h3>This tree is empty — Add your first person</h3><button type="button" className="roots-primary" onClick={() => startPerson()}><Plus size={16} /> ADD FIRST PERSON</button></div> : <div className="roots-living-tree" style={{ transform: `scale(${zoom})` }}>{branches.map(([branch, people]) => <section className="roots-family-branch" key={branch}><button type="button" className="roots-branch-header" onClick={() => toggleBranch(branch)}><span><i /> {branch}</span>{collapsed.includes(branch) ? <ChevronRight size={17} /> : <ChevronDown size={17} />}<small>{collapsed.includes(branch) ? `(${people.length} hidden)` : `${people.length} people`}</small></button>{!collapsed.includes(branch) && <div className="roots-family-leaves">{people.map((person) => <button type="button" className="roots-person-leaf" key={person.id} onClick={() => setSelectedPersonId(person.id)}><span className="roots-person-photo">{person.photo ? <img src={person.photo} alt="PacinGuy Productions- PcinGame Universe" /> : person.firstName.slice(0, 1).toUpperCase()}</span><strong>{fullName(person)}</strong><small>{relationshipLabel(person.id) || "Family member"}</small></button>)}</div>}</section>)}</div>}</div><div className="roots-family-tree-footer"><button type="button" onClick={() => setModal("tree-note")}><Pencil size={15} /> PRIVATE TREE NOTES</button><button type="button" onClick={exportJson}><Download size={15} /> EXPORT JSON</button><button type="button" onClick={printTree}><FileText size={15} /> PRINT / SAVE PDF</button></div><label className="roots-family-person-search"><Search size={16} /><input value={personSearch} onChange={(event) => setPersonSearch(event.target.value)} placeholder="Search person in this tree" /></label></section>}
    {selectedPerson && <div className="roots-family-person-drawer" role="dialog" aria-modal="true"><div className="roots-person-drawer-header"><button type="button" onClick={() => setSelectedPersonId(null)}><ArrowLeft size={16} /> PERSON CARD</button><button type="button" className="roots-drawer-close" onClick={() => setSelectedPersonId(null)} aria-label="Close person card"><X /></button></div><span className="roots-family-eyebrow">PERSON CARD</span><div className="roots-drawer-avatar">{selectedPerson.photo ? <img src={selectedPerson.photo} alt="PacinGuy Productions- PcinGame Universe" /> : selectedPerson.firstName.slice(0, 1).toUpperCase()}</div><h2>{fullName(selectedPerson)}</h2><p>{dateRange(selectedPerson)}</p><p>Family name: <b>{surname(selectedPerson)}</b></p>{selectedPerson.notes && <blockquote>{selectedPerson.notes}</blockquote>}<div className="roots-drawer-actions"><button type="button" onClick={() => startPerson(selectedPerson)}><Pencil size={15} /> EDIT</button><button type="button" onClick={() => setRelatedSheet(true)}><Plus size={15} /> ADD RELATED</button><button type="button" onClick={() => removeFromTree(selectedPerson)}>REMOVE FROM THIS TREE</button><button type="button" onClick={() => deletePersonGlobally(selectedPerson)} className="roots-danger">REMOVE FROM ALL TREES</button></div><small>Also appears in: {store.trees.filter((tree) => tree.memberIds.includes(selectedPerson.id)).map((tree) => tree.title).join(", ") || "No other trees"}</small></div>}
    {relatedSheet && selectedPerson && <div className="roots-related-sheet-backdrop" role="dialog" aria-modal="true"><section className="roots-related-sheet"><button type="button" className="roots-drawer-close" onClick={() => setRelatedSheet(false)} aria-label="Close related choices"><X /></button><span className="roots-family-eyebrow">ADD RELATED PERSON</span><h2>Connect to {fullName(selectedPerson)}</h2><p>Choose the relationship to create, then complete the person card.</p><div className="roots-related-choice-grid"><button type="button" onClick={() => startRelated("parent-child")}>＋ ADD PARENT</button><button type="button" onClick={() => startRelated("parent-child")}>＋ ADD CHILD</button><button type="button" onClick={() => startRelated("spouse-partner")}>♡ ADD SPOUSE / PARTNER</button><button type="button" onClick={() => startRelated("sibling")}>＋ ADD SIBLING</button></div></section></div>}
    {modal === "new-tree" && <div className="roots-family-modal"><section><button type="button" className="roots-drawer-close" onClick={() => setModal(null)}><X /></button><h2>New family tree</h2><label>Tree title *<input autoFocus value={treeDraft.title} onChange={(event) => setTreeDraft({ ...treeDraft, title: event.target.value })} placeholder="Smith Family — Client Johnson" /></label><label>Private operator note<textarea value={treeDraft.ownerOperatorNote} onChange={(event) => setTreeDraft({ ...treeDraft, ownerOperatorNote: event.target.value })} placeholder="Internal note — not shown in Print View" /></label><button type="button" className="roots-primary" onClick={newTree}>CREATE TREE</button></section></div>}
    {modal === "person" && <div className="roots-family-modal"><section><button type="button" className="roots-drawer-close" onClick={() => setModal(null)}><X /></button><h2>{editingPersonId ? "Edit person" : relatedFromId ? `Add related person` : "Add person"}</h2>{relatedFromId && selectedPerson && <p className="roots-related-context">Adding a {relationshipDraft.type === "spouse-partner" ? "spouse / partner" : relationshipDraft.type === "sibling" ? "sibling" : "parent or child"} of {fullName(selectedPerson)}. Relationship is locked.</p>}{formError && <p className="roots-form-error" role="alert">{formError}</p>}<div className="roots-person-form-grid"><label>First name *<input value={personDraft.firstName} onChange={(event) => setPersonDraft({ ...personDraft, firstName: event.target.value })} /></label><label>Last name *<input value={personDraft.lastName} onChange={(event) => setPersonDraft({ ...personDraft, lastName: event.target.value })} /></label><label>Maiden name<input value={personDraft.maidenName} onChange={(event) => setPersonDraft({ ...personDraft, maidenName: event.target.value })} /></label><label>Birth date<input type="date" value={personDraft.birthDate} onChange={(event) => setPersonDraft({ ...personDraft, birthDate: event.target.value })} /></label><label>Death date<input type="date" value={personDraft.deathDate} onChange={(event) => setPersonDraft({ ...personDraft, deathDate: event.target.value })} /></label><label>Photo<input type="file" accept="image/*" onChange={updatePhoto} /></label></div><label>Notes<textarea value={personDraft.notes} onChange={(event) => setPersonDraft({ ...personDraft, notes: event.target.value })} placeholder="Private operator notes about this person" /></label><div className="roots-modal-buttons"><button type="button" className="roots-primary" onClick={savePerson}>SAVE PERSON</button><button type="button" onClick={() => setModal(null)}>CANCEL</button></div></section></div>}
    {modal === "relationship" && <div className="roots-family-modal"><section><button type="button" className="roots-drawer-close" onClick={() => setModal(null)}><X /></button><h2>Add relationship</h2><label>Person A<select value={relationshipDraft.personAId} onChange={(event) => setRelationshipDraft({ ...relationshipDraft, personAId: event.target.value })}>{treePeople.map((person) => <option key={person.id} value={person.id}>{fullName(person)}</option>)}</select></label><label>Relationship type<select value={relationshipDraft.type} onChange={(event) => setRelationshipDraft({ ...relationshipDraft, type: event.target.value as RelationshipType })}><option value="parent-child">Parent → Child</option><option value="spouse-partner">Spouse / Partner</option><option value="sibling">Sibling</option></select></label><label>Person B<select value={relationshipDraft.personBId} onChange={(event) => setRelationshipDraft({ ...relationshipDraft, personBId: event.target.value })}>{treePeople.map((person) => <option key={person.id} value={person.id}>{fullName(person)}</option>)}</select></label><button type="button" className="roots-primary" onClick={addRelationship}>SAVE RELATIONSHIP</button></section></div>}
    {modal === "tree-note" && <div className="roots-family-modal"><section><button type="button" className="roots-drawer-close" onClick={() => setModal(null)}><X /></button><h2>Private tree notes</h2><textarea value={selectedTree?.ownerOperatorNote || ""} onChange={(event) => selectedTree && updateTree({ ownerOperatorNote: event.target.value })} placeholder="Operator-only notes" /><button type="button" className="roots-primary" onClick={() => setModal(null)}>DONE</button></section></div>}
  </main>;
}

export const PacinRootsConfig = { id: "pacinRoots", name: "PacinRoots", sector: "Work & Family Records", description: "A local-first operator family-tree builder for client and family records.", icon: PACINROOTS_LOGO } as const;
