import React, { useState, useEffect, useRef } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, doc, query, onSnapshot, orderBy, serverTimestamp, setDoc } from 'firebase/firestore';
import { runInBackground } from './firestoreFast';
import { db } from './App'; 
import { Folder as IconFolder, FolderPlus as IconFolderPlus, Search as IconSearch, FileText as IconFileText, Trash2 as IconTrash2, PenTool as IconPenTool, Edit3 as IconEdit3, ChevronDown as IconChevronDown, X as IconX, ChevronRight as IconChevronRight, ArrowLeft as IconArrowLeft, Type as IconType, PenLine as IconPenLine } from 'lucide-react';
import NoteEditor from './NoteEditor';

const renderDrawingThumbnail = (pathsStr) => {
  if (!pathsStr || pathsStr === '[]') return null;
  try {
    const paths = JSON.parse(pathsStr);
    if (!paths.length) return null;

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    paths.forEach(p => {
       if (!p.points) return;
       p.points.forEach(pt => {
           if (pt.x < minX) minX = pt.x;
           if (pt.x > maxX) maxX = pt.x;
           if (pt.y < minY) minY = pt.y;
           if (pt.y > maxY) maxY = pt.y;
       });
    });

    if (minX === Infinity) return null;

    const pad = 30;
    minX -= pad;
    minY -= pad;
    const width = (maxX - minX) + pad * 2;
    const height = (maxY - minY) + pad * 2;

    return (
      <svg viewBox={`${minX} ${minY} ${width} ${height}`} className="w-full h-full opacity-60" preserveAspectRatio="xMidYMid meet">
        {paths.map((p, i) => {
          if (!p.points || p.points.length === 0) return null;
          let d = `M ${p.points[0].x} ${p.points[0].y}`;
          for(let j=1; j<p.points.length; j+=2) {
             const pt = p.points[j];
             if(pt) d += ` L ${pt.x} ${pt.y}`;
          }
          return (
            <path 
              key={i} 
              d={d} 
              stroke={p.isEraser ? '#f8fafc' : p.color} 
              strokeWidth={p.size * (p.isEraser ? 3 : 1)} 
              fill="none" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              opacity={p.isHighlighter ? 0.3 : 1}
            />
          );
        })}
      </svg>
    );
  } catch(e) {
    return null;
  }
};

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 print:hidden">
      <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="bg-white w-full sm:w-[480px] rounded-t-3xl sm:rounded-2xl shadow-2xl relative z-10 animate-in slide-in-from-bottom-10 sm:slide-in-from-bottom-4 duration-300 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-stone-100">
          <h3 className="text-lg font-semibold text-stone-800">{title}</h3>
          <button onClick={onClose} className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-full transition-colors">
            <IconX size={20} />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

export default function NotesApp() {
  const [folders, setFolders] = useState([]);
  const [notes, setNotes] = useState([]);
  const [activeFolderId, setActiveFolderId] = useState(null); // null means root
  const [activeNote, setActiveNote] = useState(null);
  const [initialModeForNewNote, setInitialModeForNewNote] = useState('type');
  
  const getFolderPath = (folderId) => {
    const path = [];
    let currentId = folderId;
    while (currentId) {
      const folder = folders.find(f => f.id === currentId);
      if (folder) {
        path.unshift(folder);
        currentId = folder.parentId;
      } else {
        break;
      }
    }
    return path;
  };

  const navigateToFolder = (folderId) => {
    const depth = folderId ? getFolderPath(folderId).length : 0;
    window.history.pushState({ folderId, isFolderView: true, depth }, '');
    setActiveFolderId(folderId);
    setSearchQuery('');
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { type, id }
  const [renameFolder, setRenameFolder] = useState(null); // folder object
  const [renameValue, setRenameValue] = useState('');

  const isCreatingFolderRef = useRef(isCreatingFolder);
  useEffect(() => {
    isCreatingFolderRef.current = isCreatingFolder;
  }, [isCreatingFolder]);

  useEffect(() => {
    const handlePopState = (e) => {
      // NoteEditor handles its own popstate if a note is open.
      if (activeNote) return;

      if (isCreatingFolderRef.current) {
        setIsCreatingFolder(false);
        setNewFolderName('');
      }

      if (e.state && e.state.isFolderView !== undefined) {
        setActiveFolderId(e.state.folderId || null);
      } else {
        setActiveFolderId(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [activeNote]);
  
  const folderFormRef = React.useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (folderFormRef.current && !folderFormRef.current.contains(e.target)) {
        if (isCreatingFolderRef.current) {
          window.history.back(); // Pops the state and relies on popstate listener to close
        }
      }
    };
    if (isCreatingFolder) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isCreatingFolder]);

  // Fetch Folders
  useEffect(() => {
    const q = query(collection(db, 'folders'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setFolders(data);
    });
    return unsub;
  }, []);

  // Fetch all notes
  useEffect(() => {
    const q = query(collection(db, 'notes'), orderBy('updatedAt', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setNotes(data);
    });
    return unsub;
  }, []);

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    try {
      runInBackground(addDoc(collection(db, 'folders'), {
        name: newFolderName.trim(),
        parentId: activeFolderId || null,
        createdAt: serverTimestamp()
      }), 'Error creating folder');
      setNewFolderName('');
      window.history.back(); // Pop the creating folder state
    } catch (error) {
      alert("Error creating folder: " + error.message);
    }
  };

  const promptDeleteFolder = (e, folderId) => {
    e.stopPropagation();
    setDeleteConfirm({ type: 'folder', id: folderId });
  };

  const promptRenameFolder = (e, folder) => {
    e.stopPropagation();
    setRenameFolder(folder);
    setRenameValue(folder.name);
  };

  const handleRenameFolderSubmit = async (e) => {
    e.preventDefault();
    if (!renameValue.trim() || !renameFolder) return;
    try {
      runInBackground(updateDoc(doc(db, 'folders', renameFolder.id), {
        name: renameValue.trim()
      }), 'Error renaming folder');
      setRenameFolder(null);
    } catch (error) {
      alert("Error renaming folder: " + error.message);
    }
  };

  const confirmDeleteFolder = async (folderId) => {
    const tempId = folderId;
    setDeleteConfirm(null);
    const getAllFolderIdsToDelete = (fId) => {
      let ids = [fId];
      const children = folders.filter(f => f.parentId === fId);
      for (const child of children) {
        ids = [...ids, ...getAllFolderIdsToDelete(child.id)];
      }
      return ids;
    };
    
    const folderIdsToDelete = getAllFolderIdsToDelete(tempId);
    
    for (const id of folderIdsToDelete) {
      const folderNotes = notes.filter(n => n.folderId === id);
      for (const n of folderNotes) {
        runInBackground(deleteDoc(doc(db, 'notes', n.id)), 'Error deleting note');
      }
      runInBackground(deleteDoc(doc(db, 'folders', id)), 'Error deleting folder');
    }
    
    if (folderIdsToDelete.includes(activeFolderId)) {
      setActiveFolderId(null);
    }
  };

  const handleCreateNote = (startMode = 'type') => {
    const noteType = startMode === 'type' ? 'text' : 'draw';
    const newNote = {
      folderId: activeFolderId,
      type: noteType,
      title: '',
      textContent: '',
      richTextHTML: '',
      drawingPaths: '[]',
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp()
    };
    
    const newDocRef = doc(collection(db, 'notes'));
    setDoc(newDocRef, newNote); // non-blocking write
    
    setInitialModeForNewNote(startMode);
    const depth = getFolderPath(activeFolderId).length + 1;
    window.history.pushState({ noteOpen: true, depth }, '');
    setActiveNote({ id: newDocRef.id, ...newNote });
  };

  const handleSaveNote = async (noteData) => {
    if (!activeNote) return;
    try {
      runInBackground(updateDoc(doc(db, 'notes', activeNote.id), {
        ...noteData,
        updatedAt: serverTimestamp()
      }), 'Error saving note');
      setActiveNote(null);
    } catch (error) {
      alert("Error saving note: " + error.message);
    }
  };

  const promptDeleteNote = (e, noteId) => {
    e.stopPropagation();
    setDeleteConfirm({ type: 'note', id: noteId });
  };

  const confirmDeleteNote = async (noteId) => {
    const tempId = noteId;
    setDeleteConfirm(null);
    try {
      runInBackground(deleteDoc(doc(db, 'notes', tempId)), 'Error deleting note');
      if (activeNote && activeNote.id === tempId) setActiveNote(null);
    } catch (error) {
      alert("Error deleting note: " + error.message);
    }
  };

  const openExistingNote = (note) => {
    setInitialModeForNewNote(note.type === 'draw' ? 'draw' : 'type'); // Open in the correct mode based on note type
    const depth = getFolderPath(activeFolderId).length + 1;
    window.history.pushState({ noteOpen: true, depth }, '');
    setActiveNote(note);
  };

  // Filter notes
  const displayedNotes = notes.filter(note => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (note.title || '').toLowerCase().includes(q) || 
             (note.textContent || '').toLowerCase().includes(q);
    }
    return activeFolderId ? note.folderId === activeFolderId : !note.folderId;
  });

  const displayedFolders = folders.filter(f => {
    if (searchQuery.trim()) {
       return f.name.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return f.parentId === (activeFolderId || null);
  });

  if (activeNote) {
    return (
      <NoteEditor 
        note={activeNote} 
        folderPath={getFolderPath(activeFolderId)}
        onSave={handleSaveNote} 
        onBack={() => setActiveNote(null)} 
        onDelete={(e) => promptDeleteNote(e, activeNote.id)}
        initialMode={initialModeForNewNote}
      />
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#f6f4f0] relative max-w-3xl mx-auto w-full">
      {/* App Style Header */}
      <div className="bg-[#f6f4f0] px-4 pt-6 pb-4 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar mask-edges flex-1 mr-2">
            {activeFolderId && (
              <button 
                onClick={() => {
                  const path = getFolderPath(activeFolderId);
                  const parentId = path.length > 1 ? path[path.length - 2].id : null;
                  navigateToFolder(parentId);
                }} 
                className="p-1 -ml-1 text-[#4a3b32] hover:bg-stone-200 rounded-lg shrink-0 mr-1"
              >
                 <IconArrowLeft size={22} />
              </button>
            )}
            <button onClick={() => navigateToFolder(null)} className="text-xl font-bold text-[#3a2e26] shrink-0 hover:opacity-80">
              Notes
            </button>
            {activeFolderId && getFolderPath(activeFolderId).map(f => (
              <React.Fragment key={f.id}>
                <IconChevronRight size={18} className="text-stone-400 shrink-0" />
                <button onClick={() => navigateToFolder(f.id)} className="text-xl font-bold text-[#3a2e26] shrink-0 hover:opacity-80 truncate max-w-[120px] sm:max-w-[200px]">
                  {f.name}
                </button>
              </React.Fragment>
            ))}
          </div>
          
          <button 
            onClick={() => {
              if (isCreatingFolder) {
                window.history.back();
              } else {
                window.history.pushState({ creatingFolder: true }, '');
                setIsCreatingFolder(true);
              }
            }}
            className="w-9 h-9 flex items-center justify-center bg-white rounded-full text-[#4a3b32] shadow-sm active:scale-95 transition-transform shrink-0"
          >
            <IconFolderPlus size={20} />
          </button>
        </div>

        {isCreatingFolder && (
          <form ref={folderFormRef} onSubmit={handleCreateFolder} className="mb-4 flex gap-2">
            <input 
              type="text" 
              autoFocus
              placeholder="New Folder Name"
              value={newFolderName}
              onChange={e => setNewFolderName(e.target.value)}
              className="flex-1 px-4 py-3 bg-white border border-stone-200 rounded-xl shadow-sm outline-none text-base focus:border-[#4a3b32] focus:ring-2 focus:ring-[#4a3b32]/20 transition-all"
            />
            <button 
              type="submit"
              disabled={!newFolderName.trim()}
              className="px-5 py-3 bg-[#4a3b32] text-white font-semibold rounded-xl shadow-sm hover:bg-[#3a2e26] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Create
            </button>
          </form>
        )}

        <div className="relative">
          <IconSearch size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input 
            type="text" 
            placeholder="Search notes" 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-stone-200 rounded-full shadow-sm outline-none focus:border-[#4a3b32] focus:ring-2 focus:ring-[#4a3b32]/20 transition-all text-sm text-stone-800 placeholder-stone-400 h-10"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-32">
        {/* Folders Grid - Only show on root level or search */}
        {displayedFolders.length > 0 && (
          <div className="mb-8">
            {!searchQuery && <h3 className="text-sm font-semibold text-gray-500 mb-3 px-1">Folders</h3>}
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 sm:gap-4">
              {displayedFolders.map(folder => (
                <div 
                  key={folder.id} 
                  onClick={() => navigateToFolder(folder.id)}
                  className="relative select-none cursor-pointer active:scale-95 transition-transform group bg-transparent w-full aspect-[4/3]"
                >
                  <svg width="100%" height="100%" viewBox="0 0 200 150" className="absolute inset-0" style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.06))' }}>
                    {/* Back Colored Tab */}
                    <path 
                      d="M 85 8 L 155 8 Q 165 8 172 15 L 181 24 Q 186 29 186 36 L 186 50 L 85 50 Z" 
                      fill="#e7e5e4" 
                      className="transition-colors group-hover:fill-[#d6d3d1]"
                    />
                    {/* Front White Folder Body */}
                    <path 
                      d="M 0 22 A 22 22 0 0 1 22 0 L 70 0 Q 77 0 82 5 L 100 23 Q 105 28 112 28 L 178 28 A 22 22 0 0 1 200 50 L 200 128 A 22 22 0 0 1 178 150 L 22 150 A 22 22 0 0 1 0 128 Z" 
                      fill="#ffffff" 
                    />
                  </svg>
                  
                  <div className="absolute inset-0 px-4 pb-3 pt-3 md:px-5 md:pb-4 md:pt-4 flex flex-col justify-between pointer-events-none">
                    <span className="text-[15px] md:text-[17px] font-medium text-stone-400 tracking-tight shrink-0">{notes.filter(n => n.folderId === folder.id).length}</span>
                    <span className="text-[13px] font-semibold md:font-medium text-stone-800 leading-snug line-clamp-2 break-words shrink-0">
                      {folder.name}
                    </span>
                  </div>
                  
                  <div className="absolute top-2 right-2 flex flex-col gap-1.5 z-10">
                    <button 
                      onClick={(e) => promptRenameFolder(e, folder)}
                      className="p-1.5 bg-stone-50 rounded-full text-stone-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-stone-700 hover:bg-stone-200"
                    >
                      <IconEdit3 size={14} />
                    </button>
                    <button 
                      onClick={(e) => promptDeleteFolder(e, folder.id)}
                      className="p-1.5 bg-stone-50 rounded-full text-stone-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500 hover:bg-red-50"
                    >
                      <IconTrash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notes Grid */}
        <div>
          {!searchQuery && <h3 className="text-sm font-semibold text-gray-500 mb-3 px-1">{activeFolderId ? 'Notes in folder' : 'Notes'}</h3>}
          
          {displayedNotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center pt-12 pb-8 text-center animate-in fade-in duration-500">
              <div className="w-20 h-20 bg-stone-200/50 rounded-full flex items-center justify-center mb-4 text-stone-400">
                <IconFileText size={32} />
              </div>
              <h3 className="text-lg font-semibold text-stone-800 mb-1">
                No notes found
              </h3>
              <p className="text-stone-500 text-sm mb-6">Create a new note or folder to get started.</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 sm:gap-4">
              {displayedNotes.map(note => (
                <div 
                  key={note.id} 
                  onClick={() => openExistingNote(note)}
                  className="bg-white rounded-[20px] p-3 pb-8 shadow-[0_2px_8px_rgba(0,0,0,0.04)] aspect-[4/4.5] relative select-none cursor-pointer active:scale-95 transition-transform flex flex-col border border-black/5 group"
                >
                  <button 
                    onClick={(e) => promptDeleteNote(e, note.id)}
                    className="absolute top-2 right-2 p-1.5 z-20 bg-stone-100/80 backdrop-blur rounded-full text-stone-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500 hover:bg-red-50"
                  >
                    <IconTrash2 size={14} />
                  </button>

                  <h3 className="font-bold text-stone-800 text-xs line-clamp-1 mb-1 shrink-0 z-10 relative">
                    {note.title || 'Untitled'}
                  </h3>
                  
                  <div className="flex-1 overflow-hidden relative w-full h-full">
                    {note.type === 'draw' ? (
                      <div className="absolute -inset-4 top-0 bg-stone-50/30 rounded-b-[20px] pointer-events-none flex items-center justify-center overflow-hidden z-0">
                         {renderDrawingThumbnail(note.drawingPaths)}
                      </div>
                    ) : (
                      <p className="text-stone-500 text-[10px] leading-relaxed line-clamp-4 overflow-hidden break-words relative z-10">
                        {note.textContent || "No text..."}
                      </p>
                    )}
                  </div>
                  
                  <div className="text-[9px] text-stone-400 font-semibold uppercase absolute bottom-3 left-3 z-10 flex items-center gap-1">
                    {note.type === 'text' ? <IconType size={10} strokeWidth={3} /> : <IconPenLine size={10} strokeWidth={3} />}
                    <span>{note.updatedAt?.toDate().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-28 sm:bottom-8 right-4 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 z-40 print:hidden flex flex-col sm:flex-row gap-3 items-end sm:items-center">
        {/* Text Note FAB */}
        <button 
          onClick={() => handleCreateNote('type')}
          className="flex items-center justify-center gap-2 w-14 h-14 sm:w-auto sm:h-12 sm:px-6 bg-white text-stone-700 shadow-[0_8px_30px_rgba(0,0,0,0.12)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.2)] rounded-full transition-all active:scale-95 border border-stone-100"
          title="New Text Note"
        >
          <IconType size={22} strokeWidth={2.5} className="shrink-0" />
          <span className="hidden sm:block font-bold text-sm whitespace-nowrap">Add Text Note</span>
        </button>
        
        {/* Draw Note FAB */}
        <button 
          onClick={() => handleCreateNote('draw')}
          className="flex items-center justify-center gap-2 w-14 h-14 sm:w-auto sm:h-12 sm:px-6 bg-[#4a3b32] text-white shadow-[0_8px_30px_rgba(74,59,50,0.3)] hover:shadow-[0_8px_30px_rgba(74,59,50,0.4)] hover:bg-[#3a2e26] rounded-full transition-all active:scale-95"
          title="New Draw Note"
        >
          <IconPenLine size={22} className="shrink-0" />
          <span className="hidden sm:block font-bold text-sm whitespace-nowrap">Add Draw Note</span>
        </button>
      </div>
      {/* Modals */}
      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title={`Delete ${deleteConfirm?.type === 'folder' ? 'Folder' : 'Note'}?`}>
        <p className="text-stone-600 mb-6">
          {deleteConfirm?.type === 'folder' 
            ? "Are you sure you want to delete this folder? All notes inside it will also be permanently deleted."
            : "Are you sure you want to delete this note? This action cannot be undone."}
        </p>
        <div className="flex gap-3 justify-end">
          <button 
            onClick={() => setDeleteConfirm(null)}
            className="px-5 py-2.5 rounded-xl font-medium text-stone-600 hover:bg-stone-100 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={() => {
              if (deleteConfirm.type === 'folder') confirmDeleteFolder(deleteConfirm.id);
              else confirmDeleteNote(deleteConfirm.id);
            }}
            className="px-5 py-2.5 rounded-xl font-medium text-white bg-red-600 hover:bg-red-700 transition-colors shadow-sm shadow-red-600/20"
          >
            Yes, Delete
          </button>
        </div>
      </Modal>

      <Modal isOpen={!!renameFolder} onClose={() => setRenameFolder(null)} title="Rename Folder">
        <form onSubmit={handleRenameFolderSubmit}>
          <input 
            type="text" 
            autoFocus
            value={renameValue}
            onChange={e => setRenameValue(e.target.value)}
            className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl outline-none text-base focus:border-[#4a3b32] focus:ring-2 focus:ring-[#4a3b32]/20 mb-6"
          />
          <div className="flex gap-3 justify-end">
            <button 
              type="button"
              onClick={() => setRenameFolder(null)}
              className="px-5 py-2.5 rounded-xl font-medium text-stone-600 hover:bg-stone-100 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={!renameValue.trim()}
              className="px-5 py-2.5 rounded-xl font-medium text-white bg-[#4a3b32] hover:bg-[#3a2e26] disabled:opacity-50 transition-colors"
            >
              Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
