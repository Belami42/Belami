import React, { useState, useMemo, useRef } from 'react';
import { Button } from './components/Button';
import { Input } from './components/Input';
import { Modal } from './components/Modal';
import { MOCK_USERS, MOCK_COMPANIES, MOCK_PERIODS, INITIAL_APPLICATIONS } from './constants';
import { User, Company, Period, Application, UserRole, AppStatus, ClassLevel } from './types';
import { generateCoverLetter, generateCVDescription } from './services/geminiService';

// --- SVGs for UI ---
const UserIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>;
const CheckCircleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>;
const XCircleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>;
const UploadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>;
const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>;
const PrinterIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 4v3H4a2 2 0 00-2 2v3a2 2 0 002 2h1v2a2 2 0 002 2h6a2 2 0 002-2v-2h1a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zm0 8H7v4h6v-4z" clipRule="evenodd" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>;
const PencilIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg>;
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" /></svg>;
const SearchIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" /></svg>;
const EyeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z" /><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" /></svg>;

const BACKGROUND_URL = "https://upload.wikimedia.org/wikipedia/commons/e/e0/Lyc%C3%A9e_%C3%89tienne_Mimard.jpg";

export default function App() {
  // Global Data State
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [periods, setPeriods] = useState<Period[]>(MOCK_PERIODS);
  const [companies, setCompanies] = useState<Company[]>(MOCK_COMPANIES);
  
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [applications, setApplications] = useState<Application[]>(INITIAL_APPLICATIONS);
  
  // Student State
  const [selectedPeriodId, setSelectedPeriodId] = useState<string>('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedSector, setSelectedSector] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [studentTab, setStudentTab] = useState<'catalog' | 'history'>('catalog');
  
  // Application Flow State
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [applicationStep, setApplicationStep] = useState<'details' | 'documents'>('details');
  
  // Doc Gen State
  const [generatedLetter, setGeneratedLetter] = useState('');
  const [generatedCVProfile, setGeneratedCVProfile] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Teacher State
  const [teacherTab, setTeacherTab] = useState<'requests' | 'followup' | 'catalog'>('requests');
  const [teacherCatalogMode, setTeacherCatalogMode] = useState<'list' | 'grid'>('list');
  const [selectedStudentForFollowUp, setSelectedStudentForFollowUp] = useState<User | null>(null);

  // Admin State
  const [adminTab, setAdminTab] = useState<'teachers' | 'periods' | 'classes' | 'companies'>('teachers');
  const [newTeacherForm, setNewTeacherForm] = useState({ name: '', email: '' });
  const [newPeriodForm, setNewPeriodForm] = useState({ label: '', startDate: '', endDate: '', level: ClassLevel.SECONDE });
  
  // Admin Editing State
  const [selectedAdminClassLevel, setSelectedAdminClassLevel] = useState<ClassLevel | null>(null);
  
  // -- Modals for Manual Add/Edit --
  const [isCompanyFormOpen, setIsCompanyFormOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Partial<Company>>({});
  const [pappersQuery, setPappersQuery] = useState('');
  
  const [isStudentFormOpen, setIsStudentFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Partial<User>>({});

  // Login UI State
  const [loginTab, setLoginTab] = useState<'admin' | 'teachers' | '2pmia' | '1mspc' | 'tmspc'>('admin');

  // CSV Refs
  const companiesFileInput = useRef<HTMLInputElement>(null);
  const studentsFileInput = useRef<HTMLInputElement>(null);

  // --- Auth & Helper ---

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    if (user.role === UserRole.STUDENT && user.level) {
        // Auto select period
        const p = periods.find(p => p.level === user.level);
        if (p) setSelectedPeriodId(p.id);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedPeriodId('');
    setSearchKeyword('');
    setSelectedSector('');
    setSelectedCity('');
    setTeacherTab('requests');
    setAdminTab('teachers');
    setSelectedAdminClassLevel(null);
    setTeacherCatalogMode('list');
    setStudentTab('catalog');
  };

  const getPeriodLabel = (id: string) => periods.find(p => p.id === id)?.label || 'Période inconnue';

  // --- Utils for Doc Actions ---

  const handleDownload = (filename: string, content: string) => {
    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element); 
    element.click();
    document.body.removeChild(element);
  };

  const downloadTemplate = (type: 'students' | 'companies') => {
      let content = '';
      let filename = '';

      if (type === 'students') {
          content = 'Nom;Email;Classe\nJean Dupont;jean.dupont@lycee.fr;2PMIA\nMarie Curie;marie.curie@lycee.fr;1MSPC';
          filename = 'modele_eleves.csv';
      } else {
          // Colonnes demandées : Nom de l'entreprise, Rue, Code Postal, Ville, Secteur, SIRET, Nom Contact, Téléphone, Mail
          content = 'Nom;Rue;Code Postal;Ville;Secteur;SIRET;Contact;Téléphone;Email\nEntreprise ABC;12 Rue de l\'Industrie;44000;Nantes;Industrie;12345678900010;M. Directeur;0240000000;contact@abc.fr';
          filename = 'modele_entreprises.csv';
      }

      const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const handlePrint = (title: string, content: string) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${title}</title>
            <style>
              body { font-family: sans-serif; padding: 40px; line-height: 1.6; max-width: 800px; margin: 0 auto; }
              pre { white-space: pre-wrap; font-family: sans-serif; }
              .header-logo { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #eee; padding-bottom: 20px; }
              .header-logo img { height: 80px; display: none; }
              .school-info { font-size: 0.9em; color: #555; margin-top: 10px; }
            </style>
          </head>
          <body>
            <div class="header-logo">
               <div class="school-info">
                  <strong>Lycée Polyvalent Étienne Mimard</strong><br/>
                  32 Rue Étienne Mimard, 42000 Saint-Étienne<br/>
                  Tél : 04 77 49 59 20
               </div>
            </div>
            <h1>${title}</h1>
            <pre>${content}</pre>
            <script>
              window.onload = function() { window.print(); window.close(); }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  // --- Logic: Availability ---
  const getCompanyAppCount = (companyId: string, periodId: string) => {
      return applications.filter(a => a.companyId === companyId && a.periodId === periodId).length;
  };

  const isCompanyAvailableForStudent = (companyId: string, periodId: string) => {
    if (!periodId) return true;
    
    // Check global limit (Max 3 applications per company per period)
    const count = getCompanyAppCount(companyId, periodId);
    if (count >= 3) return false;

    return true;
  };

  const hasStudentAppliedToCompany = (studentId: string, periodId: string, companyId: string) => {
    return applications.some(app => app.studentId === studentId && app.periodId === periodId && app.companyId === companyId);
  };

  const getStudentApplications = (studentId: string, periodId: string) => {
    return applications.filter(app => app.studentId === studentId && app.periodId === periodId);
  };

  // Compute unique sectors
  const availableSectors = useMemo(() => {
    const sectors = companies.map(c => c.sector).filter(Boolean);
    return Array.from(new Set(sectors)).sort();
  }, [companies]);

  // Compute unique cities
  const availableCities = useMemo(() => {
    const cities = companies.map(c => c.city).filter(Boolean);
    return Array.from(new Set(cities)).sort();
  }, [companies]);

  // --- CRUD Logic ---

  const deleteUser = (userId: string) => {
      if(window.confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) {
          setUsers(users.filter(u => u.id !== userId));
      }
  };

  const deleteCompany = (companyId: string) => {
      if(window.confirm("Êtes-vous sûr de vouloir supprimer cette entreprise ?")) {
          setCompanies(companies.filter(c => c.id !== companyId));
      }
  };

  const simulatePappersSearch = () => {
    if (!pappersQuery) return;
    // Simulation: Mock data based on query
    const mockData = {
        name: pappersQuery.length > 2 ? pappersQuery.toUpperCase() + " INDUSTRIES" : "PAPPERS SIMULATION",
        siret: Math.floor(Math.random() * 100000000000000).toString(),
        address: `${Math.floor(Math.random() * 100)} Rue de l'Innovation`,
        city: ["Nantes", "Saint-Herblain", "Rezé", "Carquefou"][Math.floor(Math.random() * 4)],
        sector: ["Industrie", "Mécanique", "Automobile", "Agroalimentaire"][Math.floor(Math.random() * 4)],
        zipCode: "44000",
        description: `Entreprise spécialisée identifiée via Pappers. Activité principale : ${pappersQuery}.`
    };
    setEditingCompany({ ...editingCompany, ...mockData });
    alert("Données importées depuis Pappers (Simulation)");
  };

  const saveCompany = () => {
      if (!editingCompany.name || !editingCompany.city) return;
      
      if (editingCompany.id) {
          setCompanies(companies.map(c => c.id === editingCompany.id ? { ...c, ...editingCompany } as Company : c));
      } else {
          const newCo: Company = {
              id: `c-${Date.now()}`,
              name: editingCompany.name,
              address: editingCompany.address || '',
              zipCode: editingCompany.zipCode || '',
              city: editingCompany.city,
              siret: editingCompany.siret || '',
              sector: editingCompany.sector || 'Non défini',
              description: editingCompany.description || '',
              history: [],
              contactName: editingCompany.contactName || '',
              contactPhone: editingCompany.contactPhone || '',
              contactEmail: editingCompany.contactEmail || ''
          };
          setCompanies([...companies, newCo]);
      }
      setIsCompanyFormOpen(false);
      setPappersQuery('');
  };

  const saveStudent = () => {
    if (!editingStudent.name || !selectedAdminClassLevel) return;

    if (editingStudent.id) {
        setUsers(users.map(u => u.id === editingStudent.id ? { ...u, ...editingStudent } as User : u));
    } else {
        const newUser: User = {
            id: `s-man-${Date.now()}`,
            name: editingStudent.name,
            email: editingStudent.email || `${editingStudent.name.split(' ')[0]}@lycee.fr`,
            role: UserRole.STUDENT,
            level: selectedAdminClassLevel,
            skills: ['Général']
        };
        setUsers([...users, newUser]);
    }
    setIsStudentFormOpen(false);
  };

  // --- Shared Actions ---

  const handleDiscover = (company: Company) => {
    setSelectedCompany(company);
    setApplicationStep('details');
    setIsDocModalOpen(true);
    setGeneratedLetter('');
    setGeneratedCVProfile('');
  };

  const handleStartApplication = async () => {
     if (!currentUser || !selectedCompany || !selectedPeriodId) return;
     
     setApplicationStep('documents');
     setIsGenerating(true);
     const period = periods.find(p => p.id === selectedPeriodId);
     if(period) {
            const params = {
            studentName: currentUser.name,
            studentLevel: currentUser.level || '',
            skills: currentUser.skills || [],
            companyName: selectedCompany.name,
            companyAddress: `${selectedCompany.address}, ${selectedCompany.zipCode || ''} ${selectedCompany.city}`,
            periodDates: `${period.startDate} au ${period.endDate}`
            };

            const [letter, cv] = await Promise.all([
                generateCoverLetter(params),
                generateCVDescription(params)
            ]);
            
            setGeneratedLetter(letter);
            setGeneratedCVProfile(cv);
     }
     setIsGenerating(false);
  };

  const submitApplication = () => {
      if (!currentUser || !selectedCompany || !selectedPeriodId) return;

      const newApp: Application = {
          id: Date.now().toString(),
          studentId: currentUser.id,
          studentName: currentUser.name,
          companyId: selectedCompany.id,
          companyName: selectedCompany.name,
          periodId: selectedPeriodId,
          periodLabel: getPeriodLabel(selectedPeriodId),
          status: AppStatus.PENDING,
          submissionDate: new Date().toLocaleDateString(),
          cvContent: generatedCVProfile,
          coverLetterContent: generatedLetter
      };

      setApplications([...applications, newApp]);
      setIsDocModalOpen(false);
      setSelectedCompany(null);
      alert("Votre candidature a été validée et envoyée pour réservation !");
  };

  // --- Teacher Actions ---
  const updateAppStatus = (appId: string, status: AppStatus) => {
      setApplications(apps => apps.map(a => a.id === appId ? { ...a, status } : a));
  };

  // --- Admin Actions ---
  
  const createTeacher = () => {
    if(!newTeacherForm.name || !newTeacherForm.email) return;
    const newUser: User = {
      id: `t-${Date.now()}`,
      name: newTeacherForm.name,
      email: newTeacherForm.email,
      role: UserRole.TEACHER
    };
    setUsers([...users, newUser]);
    setNewTeacherForm({ name: '', email: '' });
  };

  const createPeriod = () => {
    if(!newPeriodForm.label || !newPeriodForm.startDate) return;
    const newPeriod: Period = {
      id: `p-${Date.now()}`,
      label: newPeriodForm.label,
      startDate: newPeriodForm.startDate,
      endDate: newPeriodForm.endDate,
      level: newPeriodForm.level
    };
    setPeriods([...periods, newPeriod]);
    setNewPeriodForm({ label: '', startDate: '', endDate: '', level: ClassLevel.SECONDE });
  };

  const handleImportCompanies = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n');
      const newCompanies: Company[] = [];
      lines.forEach((line, idx) => {
        if(idx === 0) return; // Skip header assuming CSV has header
        const columns = line.split(';');
        
        // Basic check to ensure it has minimum columns
        if(columns.length < 2) return;

        // Map columns based on requested order: Nom;Rue;Code Postal;Ville;Secteur;SIRET;Contact;Téléphone;Email
        const [name, street, zip, city, sector, siret, contact, phone, email] = columns;

        if(name && city) {
          newCompanies.push({
            id: `c-imp-${Date.now()}-${idx}`,
            name: name.trim(),
            address: street ? street.trim() : '',
            zipCode: zip ? zip.trim() : '',
            city: city.trim(),
            sector: sector ? sector.trim() : 'Non spécifié',
            siret: siret ? siret.trim() : 'Inconnu',
            contactName: contact ? contact.trim() : '',
            contactPhone: phone ? phone.trim() : '',
            contactEmail: email ? email.trim() : '',
            description: 'Entreprise importée',
            history: []
          });
        }
      });
      setCompanies([...companies, ...newCompanies]);
      alert(`${newCompanies.length} entreprises importées !`);
    };
    reader.readAsText(file);
    if(companiesFileInput.current) companiesFileInput.current.value = '';
  };

  const handleImportStudents = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n');
      const newStudents: User[] = [];
      lines.forEach((line, idx) => {
        if(idx === 0) return; // Skip header
        const [name, email, className] = line.split(';');
        if(name && className) {
          let level = ClassLevel.SECONDE;
          if(className.includes('1MSPC')) level = ClassLevel.PREMIERE;
          if(className.includes('TMSPC')) level = ClassLevel.TERMINALE;

          newStudents.push({
             id: `s-imp-${Date.now()}-${idx}`,
             name: name.trim(),
             email: email ? email.trim() : `${name.split(' ')[0]}@lycee.fr`,
             role: UserRole.STUDENT,
             level: level,
             skills: ['Général']
          });
        }
      });
      setUsers([...users, ...newStudents]);
      alert(`${newStudents.length} élèves importés !`);
    };
    reader.readAsText(file);
    if(studentsFileInput.current) studentsFileInput.current.value = '';
  };


  // --- Renderers ---

  // Shared Company Management View (Admin & Teacher)
  const renderCompanyManagement = () => (
      <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border flex flex-col md:flex-row items-center justify-between gap-4 border-l-4 border-l-cyan-500">
              <div>
                  <h3 className="text-lg font-bold text-gray-900">Gestion des Entreprises</h3>
                  <div className="flex items-center space-x-2 mt-1">
                      <p className="text-sm text-gray-500">Cliquez sur une entreprise pour voir les détails ou compléter la fiche.</p>
                      <button onClick={() => downloadTemplate('companies')} className="text-xs text-blue-600 hover:underline flex items-center">
                          <DownloadIcon /> <span className="ml-1">Modèle CSV</span>
                      </button>
                  </div>
              </div>
              <div className="flex space-x-3">
                  <Button variant="cyan" onClick={() => { setEditingCompany({}); setIsCompanyFormOpen(true); }}>
                      <PlusIcon /> <span className="ml-2">Nouvelle Entreprise</span>
                  </Button>
                  <input 
                      type="file" 
                      accept=".csv,.txt" 
                      ref={companiesFileInput}
                      className="hidden" 
                      onChange={handleImportCompanies}
                  />
                  <Button variant="outline" onClick={() => companiesFileInput.current?.click()}>
                      <UploadIcon /> <span className="ml-2">Importer CSV</span>
                  </Button>
              </div>
          </div>
          
           <div className="bg-white shadow overflow-hidden sm:rounded-lg border border-gray-200">
               <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                      <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ville</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SIRET</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                      {companies.length === 0 ? (
                        <tr>
                            <td colSpan={4} className="px-6 py-8 text-center text-gray-500 italic">
                                Aucune entreprise enregistrée. Importez un fichier CSV ou ajoutez-en une manuellement.
                            </td>
                        </tr>
                      ) : (
                        companies.map(c => (
                          <tr 
                            key={c.id} 
                            onClick={() => { setEditingCompany(c); setIsCompanyFormOpen(true); }}
                            className="hover:bg-cyan-50 cursor-pointer transition-colors bg-white"
                          >
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{c.name}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{c.city}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{c.siret}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); setEditingCompany(c); setIsCompanyFormOpen(true); }} 
                                    className="text-cyan-600 hover:text-cyan-900 bg-cyan-50 p-1.5 rounded-full"
                                    title="Détails & Édition"
                                  >
                                      <PencilIcon />
                                  </button>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); deleteCompany(c.id); }} 
                                    className="text-red-600 hover:text-red-900 bg-red-50 p-1.5 rounded-full"
                                    title="Supprimer"
                                  >
                                      <TrashIcon />
                                  </button>
                              </td>
                          </tr>
                      )))}
                  </tbody>
              </table>
          </div>
      </div>
  );

  // Reusable Company Catalog Renderer
  const renderCompanyCatalog = (isReadOnly: boolean) => {
      const periodsToShow = currentUser?.role === UserRole.STUDENT 
          ? periods.filter(p => p.level === currentUser.level)
          : periods; // Teachers/Admins see all

      return (
          <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 border-t-4 border-t-cyan-500">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold text-gray-800">
                            {isReadOnly ? "Catalogue des Entreprises" : `Ma Recherche de Stage (${currentUser?.level})`}
                        </h2>
                        {isReadOnly && (
                            <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-1 rounded border">
                                Mode Consultation
                            </span>
                        )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Période de PFMP</label>
                            <select 
                                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-cyan-500 focus:border-cyan-500 p-2 border"
                                value={selectedPeriodId}
                                onChange={(e) => setSelectedPeriodId(e.target.value)}
                            >
                                <option value="">{currentUser?.role === UserRole.STUDENT ? "Choisir une période..." : "Toutes les périodes (Voir dispo)"}</option>
                                {periodsToShow.map(p => (
                                    <option key={p.id} value={p.id}>{p.label} ({new Date(p.startDate).toLocaleDateString()} - {new Date(p.endDate).toLocaleDateString()})</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Secteur d'activité</label>
                            <select 
                                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-cyan-500 focus:border-cyan-500 p-2 border"
                                value={selectedSector}
                                onChange={(e) => setSelectedSector(e.target.value)}
                            >
                                <option value="">Tous les secteurs</option>
                                {availableSectors.map(s => (
                                    <option key={s} value={s}>{s}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Ville</label>
                            <select 
                                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-cyan-500 focus:border-cyan-500 p-2 border"
                                value={selectedCity}
                                onChange={(e) => setSelectedCity(e.target.value)}
                            >
                                <option value="">Toutes les villes</option>
                                {availableCities.map(c => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>
                        <Input 
                            label="Recherche" 
                            placeholder="Mot-clé (Nom, Description...)" 
                            value={searchKeyword}
                            onChange={(e) => setSearchKeyword(e.target.value)}
                        />
                    </div>
                </div>

                {!isReadOnly && selectedPeriodId && currentUser && (
                    (() => {
                        const myApps = getStudentApplications(currentUser.id, selectedPeriodId);
                        if (myApps.length > 0) {
                            return (
                                <div className="bg-cyan-50 border-l-4 border-cyan-500 p-4 mb-6 rounded-r-md">
                                    <p className="text-sm text-cyan-700 font-medium mb-1">
                                        Mes candidatures pour cette période ({myApps.length}) :
                                    </p>
                                    <ul className="list-disc list-inside text-sm text-cyan-600">
                                        {myApps.map(app => (
                                            <li key={app.id}>
                                                {app.companyName} - <span className={`font-bold ${app.status === AppStatus.VALIDATED ? 'text-green-600' : app.status === AppStatus.REFUSED ? 'text-red-600' : 'text-yellow-600'}`}>{app.status}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            );
                        }
                        return null;
                    })()
                )}

                {/* Grouped Company List */}
                <div className="space-y-8">
                    {(() => {
                        const filtered = companies.filter(c => {
                            const matchSector = selectedSector ? c.sector === selectedSector : true;
                            const matchCity = selectedCity ? c.city === selectedCity : true;
                            const keywordLower = searchKeyword.toLowerCase();
                            const matchKeyword = !searchKeyword || 
                                                 c.name.toLowerCase().includes(keywordLower) ||
                                                 c.city.toLowerCase().includes(keywordLower) ||
                                                 c.description.toLowerCase().includes(keywordLower);
                            return matchSector && matchCity && matchKeyword;
                        });

                        const grouped = filtered.reduce((acc, company) => {
                            const city = company.city || 'Autres';
                            if (!acc[city]) acc[city] = [];
                            acc[city].push(company);
                            return acc;
                        }, {} as Record<string, Company[]>);

                        const sortedCities = Object.keys(grouped).sort();

                        if (sortedCities.length === 0) {
                            return <div className="text-center py-10 text-gray-500 bg-white p-8 rounded-lg shadow-sm border">Aucune entreprise trouvée pour cette recherche.</div>;
                        }

                        return sortedCities.map(city => (
                            <div key={city}>
                                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                                    <span className="bg-cyan-100 text-cyan-800 p-1.5 rounded mr-2">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg>
                                    </span>
                                    <span className="text-cyan-900">{city}</span> <span className="text-gray-400 font-normal text-sm ml-2">({grouped[city].length})</span>
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {grouped[city].map(company => {
                                        const count = selectedPeriodId ? getCompanyAppCount(company.id, selectedPeriodId) : 0;
                                        const isFull = count >= 3;
                                        const appliedHere = currentUser && selectedPeriodId ? hasStudentAppliedToCompany(currentUser.id, selectedPeriodId, company.id) : false;
                                        
                                        return (
                                            <div key={company.id} className={`bg-white rounded-lg shadow-sm border overflow-hidden flex flex-col transition-shadow hover:shadow-md ${isFull && selectedPeriodId ? 'opacity-70 bg-gray-50' : ''}`}>
                                                <div className="p-5 flex-1">
                                                    <div className="flex justify-between items-start">
                                                        <h3 className="text-lg font-bold text-gray-900">{company.name}</h3>
                                                        <div className="flex flex-col items-end space-y-1">
                                                            {selectedPeriodId && isFull && <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full font-medium">Complet (3/3)</span>}
                                                            {selectedPeriodId && !isFull && <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium">{count}/3 Candidats</span>}
                                                            {appliedHere && <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-medium">Candidaté</span>}
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col space-y-1 mt-1">
                                                        <div className="flex items-center space-x-2">
                                                            <p className="text-sm text-cyan-600 font-medium">
                                                                {company.zipCode} {company.city}
                                                            </p>
                                                            <span className="text-gray-300">•</span>
                                                            <p className="text-xs text-pink-700 bg-pink-100 px-2 py-0.5 rounded border border-pink-200">{company.sector}</p>
                                                        </div>
                                                        {company.address && <p className="text-xs text-gray-400">{company.address}</p>}
                                                    </div>
                                                    <div className="mt-4">
                                                        <p className="text-sm text-gray-600 line-clamp-3">{company.description}</p>
                                                    </div>
                                                </div>
                                                <div className="bg-gray-50 px-5 py-3 border-t border-gray-200">
                                                    {isReadOnly ? (
                                                        <Button variant="outline" disabled className="w-full">
                                                            Mode Consultation
                                                        </Button>
                                                    ) : (
                                                        <Button 
                                                            variant="cyan"
                                                            className="w-full"
                                                            disabled={!selectedPeriodId}
                                                            onClick={() => handleDiscover(company)}
                                                        >
                                                            <EyeIcon /> <span className="ml-2">Découvrir</span>
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ));
                    })()}
                </div>
            </div>
      );
  };


  if (!currentUser) {
    const admins = users.filter(u => u.role === UserRole.ADMIN);
    const teachers = users.filter(u => u.role === UserRole.TEACHER);
    const students2 = users.filter(u => u.role === UserRole.STUDENT && u.level === ClassLevel.SECONDE);
    const students1 = users.filter(u => u.role === UserRole.STUDENT && u.level === ClassLevel.PREMIERE);
    const studentsT = users.filter(u => u.role === UserRole.STUDENT && u.level === ClassLevel.TERMINALE);

    const renderUserList = (list: User[]) => (
        <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
            {list.map(user => (
              <button
                key={user.id}
                onClick={() => handleLogin(user)}
                className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-cyan-50 hover:border-cyan-300 transition-all text-sm group"
              >
                 <div className="mr-3 text-gray-400 group-hover:text-cyan-500"><UserIcon /></div>
                 <span className="font-medium text-gray-700 group-hover:text-cyan-700">{user.name}</span>
              </button>
            ))}
            {list.length === 0 && <p className="text-gray-400 text-center text-sm italic">Aucun utilisateur.</p>}
        </div>
    );

    return (
      <div 
        className="min-h-screen flex items-center justify-center p-4 bg-cover bg-center"
        style={{ backgroundImage: `url(${BACKGROUND_URL})` }}
      >
        <div className="absolute inset-0 bg-white/30 backdrop-blur-sm"></div>
        <div className="max-w-xl w-full bg-white/95 p-8 rounded-lg shadow-xl border-t-8 border-cyan-500 relative z-10">
          <div className="text-center mb-8">
             <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">PFMP MSPC MIMARD</h1>
             <p className="text-cyan-600 font-medium text-lg mt-1">Lycée Polyvalent Étienne Mimard</p>
             <div className="text-sm text-gray-500 mt-2 space-y-1">
                 <p>32 Rue Étienne Mimard, 42000 Saint-Étienne</p>
                 <p>Tél : 04 77 49 59 20</p>
             </div>
          </div>

          <div className="flex border-b border-gray-200 mb-6 overflow-x-auto pb-1">
             <button onClick={() => setLoginTab('admin')} className={`px-4 py-2 text-sm font-bold border-b-4 transition-colors ${loginTab === 'admin' ? 'border-gray-800 text-gray-900 bg-gray-100 rounded-t' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Admin</button>
             <button onClick={() => setLoginTab('teachers')} className={`px-4 py-2 text-sm font-bold border-b-4 transition-colors ${loginTab === 'teachers' ? 'border-gray-500 text-gray-700 bg-gray-50 rounded-t' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Profs</button>
             <button onClick={() => setLoginTab('2pmia')} className={`px-4 py-2 text-sm font-bold border-b-4 transition-colors ${loginTab === '2pmia' ? 'border-cyan-500 text-cyan-700 bg-cyan-50 rounded-t' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>2 PMIA</button>
             <button onClick={() => setLoginTab('1mspc')} className={`px-4 py-2 text-sm font-bold border-b-4 transition-colors ${loginTab === '1mspc' ? 'border-pink-600 text-pink-700 bg-pink-50 rounded-t' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>1 MSPC</button>
             <button onClick={() => setLoginTab('tmspc')} className={`px-4 py-2 text-sm font-bold border-b-4 transition-colors ${loginTab === 'tmspc' ? 'border-yellow-400 text-yellow-800 bg-yellow-50 rounded-t' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>T MSPC</button>
          </div>

          <div>
             {loginTab === 'admin' && renderUserList(admins)}
             {loginTab === 'teachers' && renderUserList(teachers)}
             {loginTab === '2pmia' && renderUserList(students2)}
             {loginTab === '1mspc' && renderUserList(students1)}
             {loginTab === 'tmspc' && renderUserList(studentsT)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
        className="min-h-screen flex flex-col bg-cover bg-center bg-fixed"
        style={{ backgroundImage: `url(${BACKGROUND_URL})` }}
    >
      <div className="fixed inset-0 bg-white/80 z-0"></div>

      {/* Header */}
      <header className="bg-white/95 shadow-sm sticky top-0 z-40 border-b-4 border-white relative backdrop-blur-sm">
        {/* Tricolor Border imitating the logo */}
        <div className="absolute bottom-[-4px] left-0 right-0 h-1 flex">
             <div className="h-full w-1/3 bg-cyan-500"></div>
             <div className="h-full w-1/3 bg-pink-600"></div>
             <div className="h-full w-1/3 bg-yellow-400"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-4">
             <div>
                <span className="font-extrabold text-xl sm:text-2xl text-gray-900 tracking-tight block leading-none">PFMP MSPC MIMARD</span>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest block mt-1">Lycée Étienne Mimard</span>
             </div>
          </div>
          <div className="flex items-center space-x-4">
             <div className="text-right hidden sm:block text-gray-700">
                 <div className="text-sm font-bold">{currentUser.name}</div>
                 <div className="text-xs text-gray-500 capitalize">{currentUser.role === UserRole.STUDENT ? currentUser.level : (currentUser.role === UserRole.ADMIN ? 'Administrateur' : 'Enseignant')}</div>
             </div>
             <Button variant="outline" size="sm" onClick={handleLogout} className="border-gray-300 text-gray-600 hover:bg-gray-100">Déconnexion</Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        
        {/* STUDENT VIEW */}
        {currentUser.role === UserRole.STUDENT && (
            <div className="space-y-6">
                <div className="flex space-x-2 border-b border-gray-200 pb-1">
                    <button
                        className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors border-t-4 ${studentTab === 'catalog' ? 'bg-cyan-50 text-cyan-800 border-cyan-500' : 'text-gray-500 hover:text-gray-700 border-transparent hover:bg-gray-100'}`}
                        onClick={() => setStudentTab('catalog')}
                    >
                        Catalogue Entreprises
                    </button>
                    <button
                        className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors border-t-4 ${studentTab === 'history' ? 'bg-purple-50 text-purple-800 border-purple-500' : 'text-gray-500 hover:text-gray-700 border-transparent hover:bg-gray-100'}`}
                        onClick={() => setStudentTab('history')}
                    >
                        Mes Candidatures
                    </button>
                </div>

                {studentTab === 'catalog' && renderCompanyCatalog(false)}

                {studentTab === 'history' && (
                    <div className="bg-white shadow overflow-hidden sm:rounded-lg border border-gray-200 border-l-4 border-l-purple-500">
                         <div className="px-6 py-4 border-b border-gray-200 bg-purple-50 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-purple-900">Historique de mes demandes</h3>
                            <span className="text-xs text-purple-700 bg-white px-2 py-1 rounded border border-purple-200">
                                {applications.filter(a => a.studentId === currentUser.id).length} candidatures
                            </span>
                        </div>
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Entreprise</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Période</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Documents</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {applications.filter(a => a.studentId === currentUser.id).length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-sm text-gray-500 italic">
                                            Aucune candidature effectuée pour le moment.
                                        </td>
                                    </tr>
                                ) : (
                                    applications
                                        .filter(a => a.studentId === currentUser.id)
                                        .sort((a, b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime())
                                        .map(app => (
                                        <tr key={app.id} className="hover:bg-purple-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{app.submissionDate}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{app.companyName}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{app.periodLabel}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                                    ${app.status === AppStatus.VALIDATED ? 'bg-green-100 text-green-800' : 
                                                      app.status === AppStatus.REFUSED ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                    {app.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                 {app.cvContent && (
                                                   <button onClick={() => handleDownload(`CV_${currentUser.name}_${app.companyName}.txt`, app.cvContent || '')} className="text-gray-400 hover:text-purple-600 p-1 bg-gray-50 rounded hover:bg-white border border-transparent hover:border-purple-200" title="Télécharger CV"><DownloadIcon /></button>
                                                )}
                                                {app.coverLetterContent && (
                                                   <button onClick={() => handleDownload(`LM_${currentUser.name}_${app.companyName}.txt`, app.coverLetterContent || '')} className="text-gray-400 hover:text-purple-600 p-1 bg-gray-50 rounded hover:bg-white border border-transparent hover:border-purple-200" title="Télécharger Lettre"><PrinterIcon /></button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        )}

        {/* TEACHER VIEW */}
        {currentUser.role === UserRole.TEACHER && (
            <div className="space-y-6">
                 <div className="flex space-x-2 border-b border-gray-200 pb-1">
                    <button 
                        className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors border-t-4 ${teacherTab === 'requests' ? 'bg-cyan-50 text-cyan-800 border-cyan-500' : 'text-gray-500 hover:text-gray-700 border-transparent hover:bg-gray-100'}`}
                        onClick={() => setTeacherTab('requests')}
                    >
                        Demandes en attente
                    </button>
                    <button 
                         className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors border-t-4 ${teacherTab === 'followup' ? 'bg-pink-50 text-pink-800 border-pink-600' : 'text-gray-500 hover:text-gray-700 border-transparent hover:bg-gray-100'}`}
                        onClick={() => setTeacherTab('followup')}
                    >
                        Suivi des Classes
                    </button>
                    <button 
                         className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors border-t-4 ${teacherTab === 'catalog' ? 'bg-yellow-50 text-yellow-900 border-yellow-400' : 'text-gray-500 hover:text-gray-700 border-transparent hover:bg-gray-100'}`}
                        onClick={() => setTeacherTab('catalog')}
                    >
                        Gestion Entreprises
                    </button>
                </div>

                {teacherTab === 'requests' && (
                    <div className="bg-white shadow overflow-hidden sm:rounded-lg border border-gray-200 border-l-4 border-l-cyan-500">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-cyan-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-cyan-800 uppercase tracking-wider">Élève</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-cyan-800 uppercase tracking-wider">Entreprise</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-cyan-800 uppercase tracking-wider">Période</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-cyan-800 uppercase tracking-wider">Statut</th>
                                    <th className="px-6 py-3 text-right text-xs font-bold text-cyan-800 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {applications.length === 0 ? (
                                    <tr><td colSpan={5} className="px-6 py-8 text-center text-sm text-gray-500">Aucune demande en cours.</td></tr>
                                ) : (
                                    applications.map(app => (
                                        <tr key={app.id}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{app.studentName}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{app.companyName}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{app.periodLabel}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                                    ${app.status === AppStatus.VALIDATED ? 'bg-green-100 text-green-800' : 
                                                      app.status === AppStatus.REFUSED ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                    {app.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                {app.status === AppStatus.PENDING && (
                                                    <>
                                                        <button onClick={() => updateAppStatus(app.id, AppStatus.VALIDATED)} className="text-green-600 hover:text-green-900 bg-green-50 p-1 rounded"><CheckCircleIcon /></button>
                                                        <button onClick={() => updateAppStatus(app.id, AppStatus.REFUSED)} className="text-red-600 hover:text-red-900 bg-red-50 p-1 rounded"><XCircleIcon /></button>
                                                    </>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
                
                {teacherTab === 'followup' && (
                    <div className="space-y-8">
                        {[ClassLevel.SECONDE, ClassLevel.PREMIERE, ClassLevel.TERMINALE].map(level => {
                            const studentsInClass = users.filter(u => u.role === UserRole.STUDENT && u.level === level);
                            const period = periods.find(p => p.level === level);
                            
                            // Color coding by level
                            let borderColor = 'border-cyan-500';
                            let bgColor = 'bg-cyan-50';
                            let textColor = 'text-cyan-900';
                            
                            if (level === ClassLevel.PREMIERE) {
                                borderColor = 'border-pink-600';
                                bgColor = 'bg-pink-50';
                                textColor = 'text-pink-900';
                            } else if (level === ClassLevel.TERMINALE) {
                                borderColor = 'border-yellow-400';
                                bgColor = 'bg-yellow-50';
                                textColor = 'text-yellow-900';
                            }

                            return (
                                <div key={level} className={`bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden border-l-4 ${borderColor}`}>
                                    <div className={`px-6 py-4 ${bgColor} border-b border-gray-100 flex justify-between items-center`}>
                                        <h3 className={`font-bold ${textColor}`}>Classe {level} ({studentsInClass.length} élèves)</h3>
                                        <span className={`text-sm ${textColor} font-medium bg-white px-3 py-1 rounded-full shadow-sm`}>Période: {period ? period.label : 'Aucune définie'}</span>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/3">Élève</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/3">Statut (Actuel)</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/3">Entreprise</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {studentsInClass.map(student => {
                                                    const app = applications.find(a => a.studentId === student.id && (period ? a.periodId === period.id : true));
                                                    return (
                                                        <tr key={student.id} className="hover:bg-gray-50">
                                                            <td className="px-6 py-3 whitespace-nowrap text-sm font-medium">
                                                                <button 
                                                                    onClick={() => setSelectedStudentForFollowUp(student)}
                                                                    className="text-gray-900 hover:text-blue-600 hover:underline focus:outline-none"
                                                                >
                                                                    {student.name}
                                                                </button>
                                                            </td>
                                                            <td className="px-6 py-3 whitespace-nowrap text-sm">
                                                                {!app ? (
                                                                    <span className="text-gray-400 italic">Non commencé</span>
                                                                ) : (
                                                                     <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                                                        ${app.status === AppStatus.VALIDATED ? 'bg-green-100 text-green-800' : 
                                                                          app.status === AppStatus.REFUSED ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                                        {app.status}
                                                                    </span>
                                                                )}
                                                            </td>
                                                            <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-500">
                                                                {app ? app.companyName : '-'}
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                 {teacherTab === 'catalog' && (
                    <div className="space-y-4">
                        <div className="flex justify-end space-x-2">
                             <button 
                                onClick={() => setTeacherCatalogMode('list')}
                                className={`px-3 py-1 text-xs font-medium rounded ${teacherCatalogMode === 'list' ? 'bg-yellow-400 text-gray-900 font-bold' : 'bg-white text-gray-500 border border-gray-300 hover:bg-gray-50'}`}
                            >
                                Gestion (Liste)
                            </button>
                            <button 
                                onClick={() => setTeacherCatalogMode('grid')}
                                 className={`px-3 py-1 text-xs font-medium rounded ${teacherCatalogMode === 'grid' ? 'bg-yellow-400 text-gray-900 font-bold' : 'bg-white text-gray-500 border border-gray-300 hover:bg-gray-50'}`}
                            >
                                Aperçu (Cartes)
                            </button>
                        </div>
                        {teacherCatalogMode === 'list' ? renderCompanyManagement() : renderCompanyCatalog(true)}
                    </div>
                )}
            </div>
        )}

        {/* ADMIN VIEW */}
        {currentUser.role === UserRole.ADMIN && (
            <div className="space-y-6">
                <div className="flex border-b border-gray-200 space-x-2 overflow-x-auto pb-1">
                     <button onClick={() => setAdminTab('teachers')} className={`px-3 py-2 text-sm font-bold border-t-4 rounded-t-lg transition-colors ${adminTab === 'teachers' ? 'border-gray-800 bg-gray-100 text-gray-900' : 'border-transparent text-gray-500 hover:bg-gray-50'}`}>Enseignants</button>
                     <button onClick={() => setAdminTab('periods')} className={`px-3 py-2 text-sm font-bold border-t-4 rounded-t-lg transition-colors ${adminTab === 'periods' ? 'border-gray-800 bg-gray-100 text-gray-900' : 'border-transparent text-gray-500 hover:bg-gray-50'}`}>Périodes PFMP</button>
                     <button onClick={() => setAdminTab('classes')} className={`px-3 py-2 text-sm font-bold border-t-4 rounded-t-lg transition-colors ${adminTab === 'classes' ? 'border-gray-800 bg-gray-100 text-gray-900' : 'border-transparent text-gray-500 hover:bg-gray-50'}`}>Classes & Élèves</button>
                     <button onClick={() => setAdminTab('companies')} className={`px-3 py-2 text-sm font-bold border-t-4 rounded-t-lg transition-colors ${adminTab === 'companies' ? 'border-gray-800 bg-gray-100 text-gray-900' : 'border-transparent text-gray-500 hover:bg-gray-50'}`}>Entreprises</button>
                </div>

                {/* Admin Tab: Teachers */}
                {adminTab === 'teachers' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-l-4 border-l-gray-800">
                            <h3 className="text-lg font-bold mb-4 text-gray-900">Créer un enseignant</h3>
                            <div className="space-y-4">
                                <Input label="Nom" value={newTeacherForm.name} onChange={e => setNewTeacherForm({...newTeacherForm, name: e.target.value})} />
                                <Input label="Email" value={newTeacherForm.email} onChange={e => setNewTeacherForm({...newTeacherForm, email: e.target.value})} />
                                <Button onClick={createTeacher} variant="primary">Ajouter</Button>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-l-4 border-l-gray-300">
                            <h3 className="text-lg font-bold mb-4 text-gray-700">Liste des enseignants</h3>
                            <ul className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
                                {users.filter(u => u.role === UserRole.TEACHER).map(t => (
                                    <li key={t.id} className="py-3 flex justify-between items-center hover:bg-gray-50 px-2 rounded">
                                        <div>
                                            <span className="font-medium block text-gray-800">{t.name}</span>
                                            <span className="text-gray-500 text-sm">{t.email}</span>
                                        </div>
                                        <button onClick={() => deleteUser(t.id)} className="text-gray-400 hover:text-red-600 p-1">
                                            <TrashIcon />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}

                {/* Admin Tab: Periods */}
                {adminTab === 'periods' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-l-4 border-l-gray-800">
                            <h3 className="text-lg font-bold mb-4 text-gray-900">Ajouter une période</h3>
                            <div className="space-y-4">
                                <Input label="Intitulé" value={newPeriodForm.label} onChange={e => setNewPeriodForm({...newPeriodForm, label: e.target.value})} />
                                <div className="grid grid-cols-2 gap-2">
                                    <Input type="date" label="Début" value={newPeriodForm.startDate} onChange={e => setNewPeriodForm({...newPeriodForm, startDate: e.target.value})} />
                                    <Input type="date" label="Fin" value={newPeriodForm.endDate} onChange={e => setNewPeriodForm({...newPeriodForm, endDate: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Niveau</label>
                                    <select 
                                        className="w-full border-gray-300 rounded-md shadow-sm p-2 border focus:ring-gray-800 focus:border-gray-800"
                                        value={newPeriodForm.level}
                                        onChange={(e) => setNewPeriodForm({...newPeriodForm, level: e.target.value as ClassLevel})}
                                    >
                                        <option value={ClassLevel.SECONDE}>2PMIA</option>
                                        <option value={ClassLevel.PREMIERE}>1MSPC</option>
                                        <option value={ClassLevel.TERMINALE}>TMSPC</option>
                                    </select>
                                </div>
                                <Button onClick={createPeriod} variant="primary">Créer la période</Button>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-l-4 border-l-gray-300">
                            <h3 className="text-lg font-bold mb-4 text-gray-700">Périodes existantes</h3>
                            <ul className="space-y-3">
                                {periods.map(p => (
                                    <li key={p.id} className="border-b pb-2 last:border-0 hover:bg-gray-50 px-2 rounded">
                                        <div className="font-medium text-gray-800">{p.label}</div>
                                        <div className="text-sm text-gray-500">{new Date(p.startDate).toLocaleDateString()} - {new Date(p.endDate).toLocaleDateString()}</div>
                                        <div className="text-xs bg-gray-100 text-gray-600 inline-block px-2 py-0.5 rounded mt-1">{p.level}</div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}

                {/* Admin Tab: Classes/Students */}
                {adminTab === 'classes' && (
                    <div className="space-y-6">
                        {/* Import Section */}
                        <div className="bg-white p-6 rounded-lg shadow-sm border flex items-center justify-between border-l-4 border-l-gray-800">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Importer des élèves</h3>
                                <div className="flex items-center space-x-2 mt-1">
                                    <p className="text-sm text-gray-500">Fichier CSV (Format: Nom;Email;Classe)</p>
                                    <button onClick={() => downloadTemplate('students')} className="text-xs text-blue-600 hover:underline flex items-center">
                                        <DownloadIcon /> <span className="ml-1">Modèle CSV</span>
                                    </button>
                                </div>
                            </div>
                            <div>
                                <input 
                                    type="file" 
                                    accept=".csv,.txt" 
                                    ref={studentsFileInput}
                                    className="hidden" 
                                    onChange={handleImportStudents}
                                />
                                <Button variant="outline" onClick={() => studentsFileInput.current?.click()}>
                                    <UploadIcon /> <span className="ml-2">Importer CSV</span>
                                </Button>
                            </div>
                        </div>

                        {/* Class Selectors */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {[ClassLevel.SECONDE, ClassLevel.PREMIERE, ClassLevel.TERMINALE].map(level => {
                                const count = users.filter(u => u.role === UserRole.STUDENT && u.level === level).length;
                                const isSelected = selectedAdminClassLevel === level;
                                
                                let activeClass = '';
                                if (level === ClassLevel.SECONDE) activeClass = isSelected ? 'bg-cyan-50 border-cyan-500' : 'hover:bg-cyan-50';
                                if (level === ClassLevel.PREMIERE) activeClass = isSelected ? 'bg-pink-50 border-pink-600' : 'hover:bg-pink-50';
                                if (level === ClassLevel.TERMINALE) activeClass = isSelected ? 'bg-yellow-50 border-yellow-400' : 'hover:bg-yellow-50';

                                return (
                                    <div 
                                        key={level} 
                                        onClick={() => setSelectedAdminClassLevel(level)}
                                        className={`p-4 rounded-lg shadow-sm border text-center cursor-pointer transition-all hover:shadow-md ${activeClass} ${isSelected ? 'ring-2 ring-gray-200' : 'bg-white'}`}
                                    >
                                        <div className="text-3xl font-bold mb-1 text-gray-800">{count}</div>
                                        <div className="text-gray-500 font-medium">Élèves en {level}</div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Student List for Selected Level */}
                        {selectedAdminClassLevel && (
                            <div className="bg-white shadow overflow-hidden sm:rounded-lg border border-gray-200 animate-fade-in border-t-4 border-t-gray-800">
                                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                                    <h3 className="font-bold text-gray-900">Liste : {selectedAdminClassLevel}</h3>
                                    <Button size="sm" onClick={() => { setEditingStudent({}); setIsStudentFormOpen(true); }} variant="primary">
                                        <PlusIcon /> <span className="ml-1">Ajouter un élève</span>
                                    </Button>
                                </div>
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nom</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {users.filter(u => u.role === UserRole.STUDENT && u.level === selectedAdminClassLevel).map(u => (
                                            <tr key={u.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{u.name}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{u.email}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                    <button onClick={() => { setEditingStudent(u); setIsStudentFormOpen(true); }} className="text-blue-600 hover:text-blue-900"><PencilIcon /></button>
                                                    <button onClick={() => deleteUser(u.id)} className="text-red-600 hover:text-red-900"><TrashIcon /></button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                 {/* Admin Tab: Companies */}
                 {adminTab === 'companies' && renderCompanyManagement()}

            </div>
        )}
      </main>

      {/* MODAL: APPLICATION WORKFLOW (Discover -> Apply -> Generate -> Validate) */}
      <Modal 
        isOpen={isDocModalOpen} 
        onClose={() => setIsDocModalOpen(false)} 
        title={
            applicationStep === 'details' 
            ? `Découvrir : ${selectedCompany?.name}` 
            : `Candidature : ${selectedCompany?.name}`
        }
        footer={
            <div className="flex justify-end space-x-2 w-full">
                <Button variant="secondary" onClick={() => setIsDocModalOpen(false)}>Fermer</Button>
                
                {applicationStep === 'documents' && (
                    <Button onClick={submitApplication} disabled={isGenerating} variant="cyan">Valider ma candidature</Button>
                )}
            </div>
        }
      >
        {selectedCompany && (
            <div className="space-y-6">
                {/* STEP 1: DETAILS & INFO */}
                {applicationStep === 'details' && (
                    <div className="space-y-6 animate-fade-in">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h4 className="font-bold text-gray-800 mb-2">Informations Générales</h4>
                                <div className="bg-gray-50 p-4 rounded-md space-y-2 border border-gray-200 text-sm">
                                    <p><span className="font-semibold text-gray-600">Adresse :</span> {selectedCompany.address}, {selectedCompany.zipCode} {selectedCompany.city}</p>
                                    <p><span className="font-semibold text-gray-600">Secteur :</span> <span className="text-pink-600 font-medium">{selectedCompany.sector}</span></p>
                                    <p><span className="font-semibold text-gray-600">SIRET :</span> {selectedCompany.siret}</p>
                                </div>
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-800 mb-2">Contact</h4>
                                <div className="bg-gray-50 p-4 rounded-md space-y-2 border border-gray-200 text-sm">
                                    <p><span className="font-semibold text-gray-600">Nom :</span> {selectedCompany.contactName || 'Non renseigné'}</p>
                                    <p><span className="font-semibold text-gray-600">Tél :</span> {selectedCompany.contactPhone || 'Non renseigné'}</p>
                                    <p><span className="font-semibold text-gray-600">Email :</span> {selectedCompany.contactEmail || 'Non renseigné'}</p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h4 className="font-bold text-gray-800 mb-2">Description de l'activité</h4>
                            <p className="text-gray-600 text-sm leading-relaxed border p-4 rounded-md bg-white shadow-sm">
                                {selectedCompany.description}
                            </p>
                        </div>

                        {/* AVAILABILITY CHECK */}
                        <div className="border-t pt-6">
                            <div className="flex items-center justify-between bg-cyan-50 p-4 rounded-lg border border-cyan-100">
                                <div>
                                    <h4 className="font-bold text-cyan-900">Disponibilité pour cette période</h4>
                                    <p className="text-sm text-cyan-700 mt-1">
                                        Il y a actuellement <strong className="text-lg">{getCompanyAppCount(selectedCompany.id, selectedPeriodId)}</strong> candidat(s) sur les 3 places disponibles.
                                    </p>
                                </div>
                                <div>
                                    {hasStudentAppliedToCompany(currentUser?.id || '', selectedPeriodId, selectedCompany.id) ? (
                                         <Button disabled variant="secondary">Déjà postulé ici</Button>
                                    ) : isCompanyAvailableForStudent(selectedCompany.id, selectedPeriodId) ? (
                                        <Button onClick={handleStartApplication} variant="cyan">Je postule</Button>
                                    ) : (
                                        <Button disabled variant="danger">Complet (3/3)</Button>
                                    )}
                                </div>
                            </div>
                            {!isCompanyAvailableForStudent(selectedCompany.id, selectedPeriodId) && !hasStudentAppliedToCompany(currentUser?.id || '', selectedPeriodId, selectedCompany.id) && (
                                <p className="text-xs text-red-500 mt-2 text-center">
                                    Impossible de postuler : le nombre maximum de 3 candidats pour cette entreprise sur cette période est atteint.
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {/* STEP 2: DOCUMENTS GENERATION */}
                {applicationStep === 'documents' && (
                    <div className="animate-fade-in">
                        {isGenerating ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <svg className="animate-spin h-12 w-12 text-cyan-600 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <p className="text-gray-600 font-medium text-lg">L'IA rédige votre CV et lettre de motivation...</p>
                                <p className="text-gray-400 text-sm mt-1">Personnalisation pour <span className="font-semibold text-gray-600">{selectedCompany.name}</span></p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="bg-green-50 p-4 rounded-md border border-green-200 mb-4 flex items-start">
                                    <CheckCircleIcon />
                                    <div className="ml-3">
                                        <h4 className="font-bold text-green-800 mb-1">Documents générés avec succès !</h4>
                                        <p className="text-sm text-green-700">
                                            Veuillez relire, télécharger ou imprimer vos documents avant de valider votre candidature.
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <h4 className="font-semibold text-gray-900 border-l-4 border-cyan-500 pl-2">Accroche CV</h4>
                                        <div className="flex space-x-2 items-center">
                                            <button onClick={() => handleDownload('accroche-cv.txt', generatedCVProfile)} className="text-gray-500 hover:text-blue-600 bg-gray-100 p-1.5 rounded" title="Télécharger"><DownloadIcon /></button>
                                            <button onClick={() => handlePrint('Accroche CV', generatedCVProfile)} className="text-gray-500 hover:text-blue-600 bg-gray-100 p-1.5 rounded" title="Imprimer"><PrinterIcon /></button>
                                        </div>
                                    </div>
                                    <textarea 
                                        className="w-full border-gray-300 rounded-md shadow-sm p-3 text-sm focus:ring-cyan-500 focus:border-cyan-500 border h-24 bg-gray-50"
                                        value={generatedCVProfile}
                                        onChange={(e) => setGeneratedCVProfile(e.target.value)}
                                    />
                                </div>
                                
                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <h4 className="font-semibold text-gray-900 border-l-4 border-cyan-500 pl-2">Lettre de Motivation</h4>
                                        <div className="flex space-x-2 items-center">
                                            <button onClick={() => handleDownload('lettre-motivation.txt', generatedLetter)} className="text-gray-500 hover:text-blue-600 bg-gray-100 p-1.5 rounded" title="Télécharger"><DownloadIcon /></button>
                                            <button onClick={() => handlePrint('Lettre de Motivation', generatedLetter)} className="text-gray-500 hover:text-blue-600 bg-gray-100 p-1.5 rounded" title="Imprimer"><PrinterIcon /></button>
                                        </div>
                                    </div>
                                    <textarea 
                                        className="w-full border-gray-300 rounded-md shadow-sm p-3 text-sm focus:ring-cyan-500 focus:border-cyan-500 border h-64 font-mono text-xs leading-relaxed bg-gray-50"
                                        value={generatedLetter}
                                        onChange={(e) => setGeneratedLetter(e.target.value)}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        )}
      </Modal>

      {/* MODAL: COMPANY FORM (Create/Edit) */}
      <Modal 
        isOpen={isCompanyFormOpen}
        onClose={() => setIsCompanyFormOpen(false)}
        title={editingCompany.id ? "Détails / Modifier l'entreprise" : "Nouvelle Entreprise"}
        footer={
            <div className="flex justify-end space-x-2">
                <Button variant="secondary" onClick={() => setIsCompanyFormOpen(false)}>Annuler</Button>
                <Button onClick={saveCompany} variant="primary">Enregistrer</Button>
            </div>
        }
      >
          <div className="space-y-4">
              {/* Pappers Simulation Section */}
              {!editingCompany.id && (
                  <div className="bg-cyan-50 p-4 rounded-md border border-cyan-200 mb-4">
                      <label className="block text-sm font-bold text-cyan-800 mb-2 flex items-center">
                         <span className="mr-2"><SearchIcon /></span> Recherche rapide (Simulation Pappers)
                      </label>
                      <div className="flex space-x-2">
                          <input 
                              type="text" 
                              className="flex-1 px-3 py-2 border border-cyan-300 rounded text-sm focus:ring-cyan-500 focus:border-cyan-500" 
                              placeholder="Nom de l'entreprise ou SIRET..."
                              value={pappersQuery}
                              onChange={(e) => setPappersQuery(e.target.value)}
                          />
                          <Button size="sm" onClick={simulatePappersSearch} variant="cyan">Rechercher</Button>
                      </div>
                      <p className="text-xs text-cyan-600 mt-2">
                          Tapez un nom (ex: "Tech") pour simuler une récupération automatique des données (SIRET, Adresse, etc).
                      </p>
                  </div>
              )}

              <Input label="Nom de l'entreprise" value={editingCompany.name || ''} onChange={e => setEditingCompany({...editingCompany, name: e.target.value})} placeholder="Ex: Airbus" />
              
              <div className="grid grid-cols-2 gap-4">
                  <Input label="Code Postal" value={editingCompany.zipCode || ''} onChange={e => setEditingCompany({...editingCompany, zipCode: e.target.value})} placeholder="Ex: 44000" />
                  <Input label="Ville" value={editingCompany.city || ''} onChange={e => setEditingCompany({...editingCompany, city: e.target.value})} placeholder="Ex: Nantes" />
              </div>
              
              <Input label="Adresse (Rue)" value={editingCompany.address || ''} onChange={e => setEditingCompany({...editingCompany, address: e.target.value})} placeholder="Ex: 12 Rue de l'Industrie" />
              
              <div className="grid grid-cols-2 gap-4">
                 <Input label="SIRET" value={editingCompany.siret || ''} onChange={e => setEditingCompany({...editingCompany, siret: e.target.value})} placeholder="14 chiffres" />
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Secteur d'activité</label>
                    <Input value={editingCompany.sector || ''} onChange={e => setEditingCompany({...editingCompany, sector: e.target.value})} placeholder="Ex: Aéronautique" />
                 </div>
              </div>

              <div className="bg-gray-50 p-3 rounded border border-gray-200">
                 <h4 className="text-sm font-medium text-gray-700 mb-2">Contact Entreprise</h4>
                 <div className="space-y-3">
                    <Input label="Nom du contact" value={editingCompany.contactName || ''} onChange={e => setEditingCompany({...editingCompany, contactName: e.target.value})} placeholder="Ex: M. Directeur" />
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="Téléphone" value={editingCompany.contactPhone || ''} onChange={e => setEditingCompany({...editingCompany, contactPhone: e.target.value})} placeholder="02..." />
                        <Input label="Email" value={editingCompany.contactEmail || ''} onChange={e => setEditingCompany({...editingCompany, contactEmail: e.target.value})} placeholder="contact@entreprise.fr" />
                    </div>
                 </div>
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea 
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm h-24"
                    value={editingCompany.description || ''}
                    onChange={e => setEditingCompany({...editingCompany, description: e.target.value})}
                  />
              </div>

              {editingCompany.history && editingCompany.history.length > 0 && (
                <div className="bg-yellow-50 p-3 rounded border border-yellow-200 mt-2">
                    <h4 className="text-sm font-bold text-yellow-800 mb-1">Historique des accueils (Info)</h4>
                    <ul className="list-disc list-inside text-xs text-yellow-700">
                        {editingCompany.history.map((h, i) => <li key={i}>{h}</li>)}
                    </ul>
                </div>
              )}
          </div>
      </Modal>

      {/* MODAL: STUDENT FORM (Create/Edit) */}
      <Modal 
        isOpen={isStudentFormOpen}
        onClose={() => setIsStudentFormOpen(false)}
        title={editingStudent.id ? "Modifier l'élève" : `Ajouter un élève en ${selectedAdminClassLevel}`}
        footer={
            <div className="flex justify-end space-x-2">
                <Button variant="secondary" onClick={() => setIsStudentFormOpen(false)}>Annuler</Button>
                <Button onClick={saveStudent}>Enregistrer</Button>
            </div>
        }
      >
          <div className="space-y-4">
              <Input label="Nom Prénom" value={editingStudent.name || ''} onChange={e => setEditingStudent({...editingStudent, name: e.target.value})} />
              <Input label="Email" value={editingStudent.email || ''} onChange={e => setEditingStudent({...editingStudent, email: e.target.value})} placeholder="nom@lycee.fr" />
              <p className="text-sm text-gray-500 italic">Classe sélectionnée : {selectedAdminClassLevel}</p>
          </div>
      </Modal>

    </div>
  );
}