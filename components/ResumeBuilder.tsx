
import React, { useState } from 'react';
import { ResumeData, Experience, Education, Project, Certification } from '../types';
import { polishContent, generateSummary } from '../services/geminiService';
import { Plus, Trash2, Wand2, Download, Layout, Loader2, User, Mail, Phone, Linkedin, Briefcase, GraduationCap, Code2, Calendar, Building2, Palette, Check, Printer, Sparkles, MapPin, Globe, FolderGit2, Image as ImageIcon, X, Award } from 'lucide-react';

// Helper for consistent input styling
const InputGroup = ({ icon: Icon, placeholder, value, onChange, className = "" }: any) => (
  <div className={`relative group/input ${className}`}>
    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-blue-500 transition-colors">
      <Icon className="w-4 h-4" />
    </div>
    <input
      type="text"
      placeholder={placeholder}
      className="w-full pl-10 pr-4 py-3 bg-slate-50/50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none text-sm font-medium text-slate-700 placeholder:text-slate-400 hover:bg-slate-50"
      value={value}
      onChange={onChange}
    />
  </div>
);

type TemplateType = 'modern' | 'classic' | 'professional';

const TEMPLATES: { id: TemplateType; name: string; color: string; desc: string }[] = [
  { id: 'modern', name: 'Modern', color: 'bg-blue-500', desc: 'Clean, sans-serif design with blue accents. Best for tech.' },
  { id: 'classic', name: 'Classic', color: 'bg-slate-700', desc: 'Traditional serif layout. Professional and authoritative.' },
  { id: 'professional', name: 'Professional', color: 'bg-slate-900', desc: 'Standard industry format. Black & White. ATS Optimized.' },
];

const ResumeBuilder: React.FC = () => {
  const [data, setData] = useState<ResumeData>({
    fullName: '',
    email: '',
    phone: '',
    linkedin: '',
    projectBuilt: '',
    summary: '',
    experience: [],
    education: [],
    certifications: [],
    projects: [],
    skills: '',
  });

  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType>('modern');
  const [loadingField, setLoadingField] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleInputChange = (field: keyof ResumeData, value: string) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const addExperience = () => {
    const newExp: Experience = {
      id: Date.now().toString(),
      company: '',
      role: '',
      startDate: '',
      endDate: '',
      description: ''
    };
    setData(prev => ({ ...prev, experience: [...prev.experience, newExp] }));
  };

  const updateExperience = (id: string, field: keyof Experience, value: string) => {
    setData(prev => ({
      ...prev,
      experience: prev.experience.map(e => e.id === id ? { ...e, [field]: value } : e)
    }));
  };

  const removeExperience = (id: string) => {
    setData(prev => ({
      ...prev,
      experience: prev.experience.filter(e => e.id !== id)
    }));
  };

  const addEducation = () => {
      const newEdu: Education = {
          id: Date.now().toString(),
          school: '',
          degree: '',
          year: '',
          gpa: ''
      };
      setData(prev => ({ ...prev, education: [...prev.education, newEdu]}));
  }

  const updateEducation = (id: string, field: keyof Education, value: string) => {
    setData(prev => ({
      ...prev,
      education: prev.education.map(e => e.id === id ? { ...e, [field]: value } : e)
    }));
  };

  const removeEducation = (id: string) => {
    setData(prev => ({
      ...prev,
      education: prev.education.filter(e => e.id !== id)
    }));
  };

  const addCertification = () => {
      const newCert: Certification = {
          id: Date.now().toString(),
          name: '',
          issuer: '',
          year: ''
      };
      setData(prev => ({ ...prev, certifications: [...prev.certifications, newCert] }));
  }

  const updateCertification = (id: string, field: keyof Certification, value: string) => {
      setData(prev => ({
          ...prev,
          certifications: prev.certifications.map(c => c.id === id ? { ...c, [field]: value } : c)
      }));
  }

  const removeCertification = (id: string) => {
      setData(prev => ({
          ...prev,
          certifications: prev.certifications.filter(c => c.id !== id)
      }));
  }

  const addProject = () => {
    const newProj: Project = {
      id: Date.now().toString(),
      title: '',
      technologies: '',
      description: '',
      image: ''
    };
    setData(prev => ({ ...prev, projects: [...prev.projects, newProj] }));
  };

  const updateProject = (id: string, field: keyof Project, value: string) => {
    setData(prev => ({
      ...prev,
      projects: prev.projects.map(p => p.id === id ? { ...p, [field]: value } : p)
    }));
  };

  const removeProject = (id: string) => {
    setData(prev => ({
      ...prev,
      projects: prev.projects.filter(p => p.id !== id)
    }));
  };

  const handleProjectImageUpload = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        updateProject(id, 'image', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeProjectImage = (id: string) => {
    updateProject(id, 'image', '');
  };


  const handlePolish = async (text: string, type: 'summary' | 'experience' | 'project', id?: string) => {
    if (!text) return;
    const key = id ? `${type}-${id}` : 'summary';
    setLoadingField(key);
    
    try {
      const polished = await polishContent(text, type);
      if (type === 'summary') {
        setData(prev => ({ ...prev, summary: polished }));
      } else if (type === 'experience' && id) {
        updateExperience(id, 'description', polished);
      } else if (type === 'project' && id) {
        updateProject(id, 'description', polished);
      }
    } finally {
      setLoadingField(null);
    }
  };

  const handleGenerateSummary = async () => {
      setLoadingField('summary');
      try {
          const summary = await generateSummary(data);
          setData(prev => ({...prev, summary}));
      } finally {
          setLoadingField(null);
      }
  }

  const handleDownloadPdf = async () => {
    const element = document.getElementById('resume-preview');
    if (!element) return;
    
    setIsDownloading(true);

    const filename = data.fullName 
      ? `${data.fullName.replace(/\s+/g, '_')}_Resume.pdf` 
      : 'Resume.pdf';

    try {
      // @ts-ignore
      if (typeof window !== 'undefined' && window.html2pdf) {
        const opt = {
          margin: 0, // No margin for cleaner print
          filename: filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, letterRendering: true },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        // @ts-ignore
        await window.html2pdf().set(opt).from(element).save();
      } else {
        document.title = filename.replace('.pdf', ''); 
        window.print();
      }
    } catch (error) {
      console.error("Download failed", error);
      alert("Download failed. Please try printing via your browser (Ctrl+P).");
    } finally {
      setIsDownloading(false);
    }
  };

  // --- TEMPLATE PREVIEWS (Miniature Skeletons) ---
  const renderTemplatePreview = (type: TemplateType) => {
    const SkeletonLine = ({ width = "100%", height = "4px", className = "" }: any) => (
      <div className={`bg-slate-200 rounded-full mb-1 ${className}`} style={{ width, height }}></div>
    );

    switch (type) {
      case 'modern':
        return (
          <div className="w-full h-full bg-white border border-slate-200 p-2 flex flex-col gap-2 overflow-hidden relative select-none cursor-pointer">
             {/* Header */}
             <div className="flex gap-2 mb-1">
                <div className="w-8 h-8 rounded-full bg-blue-100"></div>
                <div className="flex-1 space-y-1 pt-1">
                    <div className="w-3/4 h-2 bg-slate-800 rounded"></div>
                    <div className="w-1/2 h-1.5 bg-blue-500 rounded"></div>
                </div>
             </div>
             {/* Body */}
             <div className="grid grid-cols-3 gap-2 flex-1">
                <div className="col-span-2 space-y-2">
                   <div className="w-full h-2 bg-slate-100 rounded"></div>
                   <SkeletonLine width="90%" />
                   <SkeletonLine width="80%" />
                   <div className="mt-2 w-full h-2 bg-slate-100 rounded"></div>
                   <SkeletonLine />
                   <SkeletonLine />
                </div>
                <div className="col-span-1 bg-slate-50 p-1 rounded space-y-1.5">
                    <div className="w-full h-1.5 bg-slate-300 rounded"></div>
                    <SkeletonLine width="60%" height="2px" />
                    <SkeletonLine width="60%" height="2px" />
                    <SkeletonLine width="60%" height="2px" />
                </div>
             </div>
          </div>
        );
      case 'classic':
        return (
          <div className="w-full h-full bg-white border border-slate-200 p-2 flex flex-col gap-2 overflow-hidden relative select-none cursor-pointer">
             {/* Centered Header */}
             <div className="flex flex-col items-center mb-1 space-y-1">
                <div className="w-1/2 h-2.5 bg-slate-800 font-serif"></div>
                <div className="w-3/4 h-1 bg-slate-400"></div>
             </div>
             <div className="w-full h-[1px] bg-slate-300 mb-1"></div>
             {/* Body */}
             <div className="space-y-2 px-1">
                <div className="flex justify-between items-center border-b border-slate-200 pb-0.5">
                   <div className="w-1/4 h-1.5 bg-slate-700"></div>
                </div>
                <SkeletonLine />
                <SkeletonLine width="90%" />
                
                <div className="flex justify-between items-center border-b border-slate-200 pb-0.5 mt-2">
                   <div className="w-1/4 h-1.5 bg-slate-700"></div>
                </div>
                <SkeletonLine />
                <SkeletonLine width="80%" />
             </div>
          </div>
        );
      case 'professional':
        return (
          <div className="w-full h-full bg-white border border-slate-200 p-3 flex flex-col gap-1.5 overflow-hidden relative select-none cursor-pointer">
             {/* Standard Professional Header */}
             <div className="flex flex-col items-start mb-1">
                <div className="w-3/4 h-2.5 bg-slate-900 mb-1"></div>
                <div className="w-full h-1 bg-slate-400"></div>
             </div>
             
             {/* Section 1 */}
             <div className="w-full h-1.5 bg-slate-300 mb-1 border-b border-slate-300"></div>
             <div className="space-y-1 mb-2">
                <div className="flex justify-between">
                    <div className="w-1/3 h-1.5 bg-slate-700"></div>
                    <div className="w-1/5 h-1.5 bg-slate-400"></div>
                </div>
                <SkeletonLine width="100%" height="2px" />
                <SkeletonLine width="90%" height="2px" />
             </div>

             {/* Section 2 */}
             <div className="w-full h-1.5 bg-slate-300 mb-1 border-b border-slate-300"></div>
             <div className="space-y-1">
                <div className="flex justify-between">
                    <div className="w-1/3 h-1.5 bg-slate-700"></div>
                    <div className="w-1/5 h-1.5 bg-slate-400"></div>
                </div>
                <SkeletonLine width="100%" height="2px" />
             </div>
          </div>
        );
    }
  };

  // --- RENDERERS FOR FULL RESUME ---

  const renderModern = () => (
    <div className="p-8 md:p-12 h-full bg-white text-slate-700 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start border-b border-slate-100 pb-6 mb-8 gap-6">
        <div className="flex-1">
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight mb-3 uppercase leading-none">
            {data.fullName || 'Your Name'}
          </h1>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-500">
             {data.email && <span className="flex items-center gap-1.5 hover:text-blue-600 transition-colors"><Mail className="w-4 h-4 text-blue-500" />{data.email}</span>}
             {data.phone && <span className="flex items-center gap-1.5 hover:text-blue-600 transition-colors"><Phone className="w-4 h-4 text-blue-500" />{data.phone}</span>}
             {data.linkedin && <span className="flex items-center gap-1.5 hover:text-blue-600 transition-colors"><Linkedin className="w-4 h-4 text-blue-500" />{data.linkedin}</span>}
             {data.projectBuilt && <span className="flex items-center gap-1.5 hover:text-blue-600 transition-colors"><Globe className="w-4 h-4 text-blue-500" />{data.projectBuilt}</span>}
          </div>
        </div>
        
        {/* Initials / Avatar placeholder */}
        <div className="hidden md:flex w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 items-center justify-center shadow-sm shrink-0">
            <span className="text-2xl font-black text-blue-600">
                {data.fullName ? data.fullName.charAt(0).toUpperCase() : 'R'}
            </span>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8 h-full">
        {/* Left Column (Main) */}
        <div className="col-span-12 md:col-span-8 space-y-8">
          {data.summary && (
            <section>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span> Profile
              </h3>
              <p className="text-sm leading-relaxed text-slate-600 text-justify">
                {data.summary}
              </p>
            </section>
          )}

          <section>
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
               <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span> Experience
            </h3>
            <div className="space-y-8">
              {data.experience.length === 0 && <p className="text-slate-400 italic text-sm">Add experience to see it here...</p>}
              {data.experience.map(exp => (
                <div key={exp.id} className="relative pl-6 border-l-2 border-slate-100">
                  <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-white border-2 border-blue-500"></div>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline mb-1">
                    <h4 className="font-bold text-lg text-slate-800">{exp.role || 'Role'}</h4>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md">{exp.startDate} - {exp.endDate}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-500 mb-2 flex items-center gap-1">
                    <Building2 className="w-3 h-3" />
                    {exp.company || 'Company'}
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{exp.description || 'Description...'}</p>
                </div>
              ))}
            </div>
          </section>

          {data.projects.length > 0 && (
             <section>
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span> Projects
                </h3>
                <div className="space-y-6">
                    {data.projects.map(proj => (
                        <div key={proj.id} className="group flex gap-5 items-start">
                             {proj.image && (
                                <div className="hidden sm:block w-24 h-16 shrink-0 rounded-lg overflow-hidden border border-slate-100 mt-1 shadow-sm">
                                  <img src={proj.image} alt={proj.title} className="w-full h-full object-cover" />
                                </div>
                             )}
                             <div className="flex-1">
                                <div className="flex justify-between items-baseline mb-1">
                                    <h4 className="font-bold text-lg text-slate-800">{proj.title}</h4>
                                </div>
                                {proj.technologies && (
                                    <div className="mb-2">
                                        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100 inline-block">
                                            {proj.technologies}
                                        </span>
                                    </div>
                                )}
                                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{proj.description}</p>
                             </div>
                        </div>
                    ))}
                </div>
             </section>
          )}
        </div>

        {/* Right Column (Sidebar) */}
        <div className="col-span-12 md:col-span-4 space-y-8">
           <section className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                 <GraduationCap className="w-4 h-4 text-blue-500" /> Education
              </h3>
              <div className="space-y-5">
                 {data.education.length === 0 && <p className="text-slate-400 italic text-xs">Add education...</p>}
                 {data.education.map(edu => (
                    <div key={edu.id} className="pb-4 border-b border-slate-200 last:border-0 last:pb-0">
                        <div className="font-bold text-slate-800 text-sm leading-tight mb-1">{edu.school}</div>
                        <div className="text-xs font-bold text-blue-600 mb-1">{edu.degree}</div>
                        <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                           <span>{edu.year}</span>
                           {edu.gpa && <span className="bg-white px-1.5 py-0.5 rounded border border-slate-200">GPA: {edu.gpa}</span>}
                        </div>
                    </div>
                 ))}
              </div>
           </section>

           <section>
               <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                 <Code2 className="w-4 h-4 text-blue-500" /> Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                 {data.skills ? data.skills.split(',').map((skill, i) => (
                    <span key={i} className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-lg shadow-sm hover:border-blue-300 hover:text-blue-600 transition-colors cursor-default">
                        {skill.trim()}
                    </span>
                 )) : <p className="text-slate-400 italic text-xs">Add skills...</p>}
              </div>
           </section>

           {data.certifications.length > 0 && (
              <section>
                 <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Award className="w-4 h-4 text-blue-500" /> Certifications
                 </h3>
                 <div className="space-y-4">
                     {data.certifications.map(cert => (
                        <div key={cert.id} className="pb-3 border-b border-slate-200 last:border-0 last:pb-0">
                           <div className="font-bold text-slate-800 text-sm leading-tight mb-1">{cert.name}</div>
                           <div className="text-xs text-slate-500">{cert.issuer}</div>
                           <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mt-1">{cert.year}</div>
                        </div>
                     ))}
                 </div>
              </section>
           )}
        </div>
      </div>
    </div>
  );

  const renderClassic = () => (
    <div className="p-12 h-full bg-white text-black font-serif">
      {/* Header */}
      <div className="text-center border-b-2 border-black pb-4 mb-6">
        <h1 className="text-3xl font-bold uppercase tracking-wider mb-2 text-black">
          {data.fullName || 'Your Name'}
        </h1>
        <div className="flex justify-center flex-wrap gap-4 text-sm">
             {data.email && <span>{data.email}</span>}
             {data.phone && <span className="before:content-['•'] before:mr-4">{data.phone}</span>}
             {data.linkedin && <span className="before:content-['•'] before:mr-4">{data.linkedin}</span>}
             {data.projectBuilt && <span className="before:content-['•'] before:mr-4">{data.projectBuilt}</span>}
        </div>
      </div>

      {/* Summary */}
      {data.summary && (
        <section className="mb-6">
          <h3 className="text-md font-bold uppercase border-b border-black mb-3 pb-1 tracking-wide">Professional Summary</h3>
          <p className="text-sm leading-relaxed text-justify">
            {data.summary}
          </p>
        </section>
      )}

      {/* Experience */}
      <section className="mb-6">
        <h3 className="text-md font-bold uppercase border-b border-black mb-4 pb-1 tracking-wide">Work Experience</h3>
        <div className="space-y-5">
          {data.experience.map(exp => (
            <div key={exp.id}>
              <div className="flex justify-between items-baseline mb-1">
                <h4 className="font-bold text-lg">{exp.company}</h4>
                <span className="text-sm italic font-medium">{exp.startDate} – {exp.endDate}</span>
              </div>
              <div className="text-md font-medium italic mb-2">{exp.role}</div>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{exp.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Projects - Classic */}
      {data.projects.length > 0 && (
         <section className="mb-6">
            <h3 className="text-md font-bold uppercase border-b border-black mb-4 pb-1 tracking-wide">Projects</h3>
            <div className="space-y-4">
               {data.projects.map(proj => (
                  <div key={proj.id}>
                     <div className="flex items-baseline gap-2 mb-1">
                        <h4 className="font-bold text-lg">{proj.title}</h4>
                        {proj.technologies && <span className="text-sm italic">({proj.technologies})</span>}
                     </div>
                     <p className="text-sm leading-relaxed whitespace-pre-wrap text-justify">{proj.description}</p>
                  </div>
               ))}
            </div>
         </section>
      )}

      {/* Education */}
      <section className="mb-6">
        <h3 className="text-md font-bold uppercase border-b border-black mb-4 pb-1 tracking-wide">Education</h3>
        <div className="space-y-4">
          {data.education.map(edu => (
            <div key={edu.id} className="flex justify-between items-start">
               <div>
                  <div className="font-bold">{edu.school}</div>
                  <div className="italic text-sm">{edu.degree}</div>
               </div>
               <div className="text-right">
                  <div className="text-sm">{edu.year}</div>
                  {edu.gpa && <div className="text-sm italic">GPA: {edu.gpa}</div>}
               </div>
            </div>
          ))}
        </div>
      </section>

      {/* Skills */}
      <section className="mb-6">
        <h3 className="text-md font-bold uppercase border-b border-black mb-3 pb-1 tracking-wide">Skills</h3>
        <p className="text-sm leading-relaxed">
           {data.skills}
        </p>
      </section>

      {/* Certifications */}
      {data.certifications.length > 0 && (
        <section className="mb-6">
            <h3 className="text-md font-bold uppercase border-b border-black mb-4 pb-1 tracking-wide">Certifications</h3>
            <div className="space-y-2">
                {data.certifications.map(cert => (
                    <div key={cert.id} className="flex justify-between items-baseline">
                        <div>
                            <span className="font-bold">{cert.name}</span>
                            <span className="text-sm italic ml-2">- {cert.issuer}</span>
                        </div>
                        <span className="text-sm">{cert.year}</span>
                    </div>
                ))}
            </div>
        </section>
      )}
    </div>
  );

  // Optimized for ATS and Freshers (Education First, Black & White, Dense)
  const renderProfessional = () => (
    <div className="p-10 h-full bg-white text-slate-900 font-sans leading-normal">
      {/* Header - Simple, Centered or Left, no icons for max ATS safety */}
      <div className="border-b-2 border-slate-900 pb-4 mb-6">
        <h1 className="text-4xl font-extrabold text-slate-900 uppercase tracking-tight mb-3">
          {data.fullName || 'Your Name'}
        </h1>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-slate-700">
           {data.email && <span>{data.email}</span>}
           {data.phone && <span className="before:content-['|'] before:mr-4 text-slate-700">{data.phone}</span>}
           {data.linkedin && <span className="before:content-['|'] before:mr-4 text-slate-700">{data.linkedin}</span>}
           {data.projectBuilt && <span className="before:content-['|'] before:mr-4 text-slate-700">{data.projectBuilt}</span>}
        </div>
      </div>

      {/* Summary */}
      {data.summary && (
        <div className="mb-6">
           <h3 className="text-sm font-bold uppercase tracking-widest border-b border-slate-300 pb-1.5 mb-2.5 text-slate-900">
             Professional Summary
           </h3>
           <p className="text-sm text-slate-800 leading-relaxed text-justify">
             {data.summary}
           </p>
        </div>
      )}

      {/* Education - Top Priority for Freshers */}
      <div className="mb-6">
         <h3 className="text-sm font-bold uppercase tracking-widest border-b border-slate-300 pb-1.5 mb-4 text-slate-900">
           Education
         </h3>
         <div className="space-y-3">
            {data.education.map(edu => (
                <div key={edu.id}>
                    <div className="flex justify-between items-baseline mb-0.5">
                        <span className="font-bold text-base text-slate-900">{edu.school}</span>
                        <span className="text-sm font-bold text-slate-700">{edu.year}</span>
                    </div>
                    <div className="flex justify-between items-baseline">
                        <span className="text-sm text-slate-800 italic">{edu.degree}</span>
                        {edu.gpa && <span className="text-sm font-medium text-slate-700">GPA: {edu.gpa}</span>}
                    </div>
                </div>
            ))}
         </div>
      </div>

      {/* Technical Skills - Critical for IT */}
      <div className="mb-6">
         <h3 className="text-sm font-bold uppercase tracking-widest border-b border-slate-300 pb-1.5 mb-2.5 text-slate-900">
           Technical Skills
         </h3>
         <p className="text-sm text-slate-800 leading-relaxed font-medium">
             {data.skills}
         </p>
      </div>

      {/* Certifications */}
      {data.certifications.length > 0 && (
        <div className="mb-6">
            <h3 className="text-sm font-bold uppercase tracking-widest border-b border-slate-300 pb-1.5 mb-2.5 text-slate-900">
                Certifications
            </h3>
            <div className="space-y-2">
                {data.certifications.map(cert => (
                    <div key={cert.id} className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">{cert.name}</span>
                            <span className="text-slate-500 text-xs">|</span>
                            <span className="text-slate-700 text-sm">{cert.issuer}</span>
                        </div>
                        <span className="text-sm font-bold text-slate-700">{cert.year}</span>
                    </div>
                ))}
            </div>
        </div>
      )}
      
      {/* Projects - Professional (Dense) */}
      {data.projects.length > 0 && (
         <div className="mb-6">
             <h3 className="text-sm font-bold uppercase tracking-widest border-b border-slate-300 pb-1.5 mb-4 text-slate-900">
               Projects
             </h3>
             <div className="space-y-4">
                 {data.projects.map(proj => (
                     <div key={proj.id}>
                         <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline mb-1">
                             <span className="font-bold text-base text-slate-900">{proj.title}</span>
                         </div>
                         {proj.technologies && (
                            <div className="text-sm font-bold text-slate-700 mb-1">
                                <span className="italic">Stack:</span> {proj.technologies}
                            </div>
                         )}
                         <p className="text-sm text-slate-700 leading-relaxed">
                             {proj.description}
                         </p>
                     </div>
                 ))}
             </div>
         </div>
      )}

      {/* Experience */}
      <div>
         <h3 className="text-sm font-bold uppercase tracking-widest border-b border-slate-300 pb-1.5 mb-4 text-slate-900">
           Experience
         </h3>
         <div className="space-y-5">
            {data.experience.map(exp => (
                <div key={exp.id}>
                    <div className="flex justify-between items-baseline mb-1">
                        <span className="font-bold text-base text-slate-900">{exp.company}</span>
                        <span className="text-sm font-bold text-slate-700">{exp.startDate} – {exp.endDate}</span>
                    </div>
                    <div className="text-sm font-bold italic text-slate-800 mb-2">{exp.role}</div>
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                        {exp.description}
                    </p>
                </div>
            ))}
         </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* LEFT: Editor Section */}
      <div className="lg:col-span-5 space-y-6 pb-20 no-print">
        
        {/* Template Selector */}
        <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <div className="p-1.5 bg-purple-100 rounded-lg text-purple-600"><Palette className="w-4 h-4"/></div>
                Choose Design
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedTemplate(t.id)}
                  className={`group relative rounded-xl transition-all duration-300 overflow-hidden flex flex-col text-left h-32 md:h-40
                    ${selectedTemplate === t.id ? 'ring-2 ring-blue-500 shadow-lg shadow-blue-500/20 scale-[1.02]' : 'hover:scale-[1.02] hover:shadow-md border border-transparent hover:border-slate-200'}
                  `}
                >
                  <div className="flex-1 w-full bg-slate-50 overflow-hidden relative">
                       {renderTemplatePreview(t.id)}
                       {/* Overlay for selection */}
                       {selectedTemplate === t.id && (
                          <div className="absolute inset-0 bg-blue-500/10 flex items-center justify-center">
                              <div className="bg-blue-500 text-white rounded-full p-1 shadow-sm">
                                  <Check className="w-4 h-4" />
                              </div>
                          </div>
                       )}
                  </div>
                  <div className="px-2 py-2 bg-white w-full border-t border-slate-100 z-10">
                     <span className={`block text-xs font-bold ${selectedTemplate === t.id ? 'text-blue-600' : 'text-slate-600'}`}>{t.name}</span>
                  </div>
                </button>
              ))}
            </div>
        </div>

        {/* Input Forms */}
        <div className="bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 space-y-6">
          
          {/* Personal Info */}
          <div>
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
               <div className="p-1.5 bg-blue-100 rounded-lg text-blue-600"><User className="w-4 h-4"/></div>
               Personal Info
            </h2>
            <div className="grid grid-cols-1 gap-4">
              <InputGroup icon={User} placeholder="Full Name" value={data.fullName} onChange={(e: any) => handleInputChange('fullName', e.target.value)} />
              <div className="grid grid-cols-2 gap-4">
                <InputGroup icon={Mail} placeholder="Email" value={data.email} onChange={(e: any) => handleInputChange('email', e.target.value)} />
                <InputGroup icon={Phone} placeholder="Phone" value={data.phone} onChange={(e: any) => handleInputChange('phone', e.target.value)} />
              </div>
              <InputGroup icon={Linkedin} placeholder="LinkedIn URL" value={data.linkedin} onChange={(e: any) => handleInputChange('linkedin', e.target.value)} />
              <InputGroup icon={Globe} placeholder="Project Built / Portfolio Link" value={data.projectBuilt} onChange={(e: any) => handleInputChange('projectBuilt', e.target.value)} />
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Experience */}
          <div>
            <div className="flex justify-between items-center mb-4">
               <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                 <div className="p-1.5 bg-indigo-100 rounded-lg text-indigo-600"><Briefcase className="w-4 h-4"/></div>
                 Experience
               </h2>
               <button onClick={addExperience} className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors flex items-center gap-1">
                 <Plus className="w-3 h-3" /> Add
               </button>
            </div>
            
            <div className="space-y-6">
              {data.experience.map((exp, idx) => (
                <div key={exp.id} className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 relative group transition-all hover:bg-white hover:shadow-sm">
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <input className="bg-transparent border-b border-slate-200 focus:border-blue-500 outline-none p-1 text-sm font-bold text-slate-700" placeholder="Company Name" value={exp.company} onChange={(e) => updateExperience(exp.id, 'company', e.target.value)} />
                    <input className="bg-transparent border-b border-slate-200 focus:border-blue-500 outline-none p-1 text-sm font-bold text-slate-700" placeholder="Job Role" value={exp.role} onChange={(e) => updateExperience(exp.id, 'role', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                     <div className="relative">
                        <Calendar className="w-3 h-3 text-slate-400 absolute left-0 top-2" />
                        <input className="w-full bg-transparent border-b border-slate-200 focus:border-blue-500 outline-none p-1 pl-5 text-xs text-slate-500" placeholder="Start Date" value={exp.startDate} onChange={(e) => updateExperience(exp.id, 'startDate', e.target.value)} />
                     </div>
                     <div className="relative">
                        <Calendar className="w-3 h-3 text-slate-400 absolute left-0 top-2" />
                        <input className="w-full bg-transparent border-b border-slate-200 focus:border-blue-500 outline-none p-1 pl-5 text-xs text-slate-500" placeholder="End Date" value={exp.endDate} onChange={(e) => updateExperience(exp.id, 'endDate', e.target.value)} />
                     </div>
                  </div>
                  <div className="relative">
                     <textarea 
                        className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm text-slate-600 h-24 focus:ring-2 focus:ring-blue-100 outline-none resize-none" 
                        placeholder="Description..." 
                        value={exp.description} 
                        onChange={(e) => updateExperience(exp.id, 'description', e.target.value)} 
                     />
                     <button 
                        onClick={() => handlePolish(exp.description, 'experience', exp.id)}
                        className="absolute bottom-2 right-2 text-xs bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-2 py-1 rounded-md flex items-center gap-1 shadow-sm hover:shadow-md transition-all opacity-0 group-hover:opacity-100"
                        disabled={loadingField === `exp-${exp.id}`}
                     >
                        {loadingField === `exp-${exp.id}` ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                        Polish
                     </button>
                  </div>
                  <button onClick={() => removeExperience(exp.id)} className="absolute -top-2 -right-2 bg-white text-red-400 p-1.5 rounded-full shadow-sm border border-slate-100 opacity-0 group-hover:opacity-100 hover:text-red-600 transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <hr className="border-slate-100" />
          
           {/* Projects */}
           <div>
             <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <div className="p-1.5 bg-teal-100 rounded-lg text-teal-600"><FolderGit2 className="w-4 h-4"/></div>
                  Projects
                </h2>
                <button onClick={addProject} className="text-xs font-bold text-teal-600 bg-teal-50 px-3 py-1.5 rounded-lg hover:bg-teal-100 transition-colors flex items-center gap-1">
                  <Plus className="w-3 h-3" /> Add
                </button>
             </div>
             
             <div className="space-y-6">
               {data.projects.map((proj) => (
                 <div key={proj.id} className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 relative group transition-all hover:bg-white hover:shadow-sm">
                   <div className="grid grid-cols-1 gap-3 mb-3">
                     <input className="bg-transparent border-b border-slate-200 focus:border-teal-500 outline-none p-1 text-sm font-bold text-slate-700" placeholder="Project Title" value={proj.title} onChange={(e) => updateProject(proj.id, 'title', e.target.value)} />
                     <input className="bg-transparent border-b border-slate-200 focus:border-teal-500 outline-none p-1 text-sm text-slate-600" placeholder="Technologies Used (e.g., React, Node.js, AWS)" value={proj.technologies} onChange={(e) => updateProject(proj.id, 'technologies', e.target.value)} />
                   </div>
                   
                   {/* Image Upload */}
                   <div className="mb-3">
                      <div className="flex items-center gap-3">
                         {proj.image ? (
                             <div className="relative group/image">
                                 <img src={proj.image} alt="Project" className="w-16 h-16 object-cover rounded-lg border border-slate-200" />
                                 <button 
                                     onClick={() => removeProjectImage(proj.id)}
                                     className="absolute -top-1.5 -right-1.5 bg-red-500 text-white p-0.5 rounded-full opacity-0 group-hover/image:opacity-100 transition-opacity"
                                 >
                                     <X className="w-3 h-3" />
                                 </button>
                             </div>
                         ) : (
                             <label className="cursor-pointer flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-teal-600 transition-colors bg-white px-3 py-2 rounded-lg border border-slate-200 border-dashed hover:border-teal-300">
                                 <ImageIcon className="w-4 h-4" /> Upload Project Image
                                 <input type="file" className="hidden" accept="image/*" onChange={(e) => handleProjectImageUpload(proj.id, e)} />
                             </label>
                         )}
                      </div>
                   </div>

                   <div className="relative">
                      <textarea 
                         className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm text-slate-600 h-24 focus:ring-2 focus:ring-blue-100 outline-none resize-none" 
                         placeholder="Description..." 
                         value={proj.description} 
                         onChange={(e) => updateProject(proj.id, 'description', e.target.value)} 
                      />
                      <button 
                         onClick={() => handlePolish(proj.description, 'project', proj.id)}
                         className="absolute bottom-2 right-2 text-xs bg-gradient-to-r from-teal-500 to-emerald-500 text-white px-2 py-1 rounded-md flex items-center gap-1 shadow-sm hover:shadow-md transition-all opacity-0 group-hover:opacity-100"
                         disabled={loadingField === `project-${proj.id}`}
                      >
                         {loadingField === `project-${proj.id}` ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                         Polish
                      </button>
                   </div>
                   <button onClick={() => removeProject(proj.id)} className="absolute -top-2 -right-2 bg-white text-red-400 p-1.5 rounded-full shadow-sm border border-slate-100 opacity-0 group-hover:opacity-100 hover:text-red-600 transition-all">
                     <Trash2 className="w-3.5 h-3.5" />
                   </button>
                 </div>
               ))}
             </div>
           </div>
 
           <hr className="border-slate-100" />

           {/* Education */}
           <div>
            <div className="flex justify-between items-center mb-4">
               <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                 <div className="p-1.5 bg-emerald-100 rounded-lg text-emerald-600"><GraduationCap className="w-4 h-4"/></div>
                 Education
               </h2>
               <button onClick={addEducation} className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition-colors flex items-center gap-1">
                 <Plus className="w-3 h-3" /> Add
               </button>
            </div>
             <div className="space-y-4">
                 {data.education.map((edu) => (
                    <div key={edu.id} className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 relative group transition-all hover:bg-white hover:shadow-sm">
                        <div className="grid grid-cols-2 gap-3 mb-2">
                             <input className="bg-transparent border-b border-slate-200 focus:border-emerald-500 outline-none p-1 text-sm font-bold text-slate-700" placeholder="School / University" value={edu.school} onChange={(e) => updateEducation(edu.id, 'school', e.target.value)} />
                             <input className="bg-transparent border-b border-slate-200 focus:border-emerald-500 outline-none p-1 text-sm font-bold text-slate-700" placeholder="Degree / Major" value={edu.degree} onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)} />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                             <input className="bg-transparent border-b border-slate-200 focus:border-emerald-500 outline-none p-1 text-xs text-slate-500" placeholder="Graduation Year" value={edu.year} onChange={(e) => updateEducation(edu.id, 'year', e.target.value)} />
                             <input className="bg-transparent border-b border-slate-200 focus:border-emerald-500 outline-none p-1 text-xs text-slate-500" placeholder="GPA (Optional)" value={edu.gpa} onChange={(e) => updateEducation(edu.id, 'gpa', e.target.value)} />
                        </div>
                         <button onClick={() => removeEducation(edu.id)} className="absolute -top-2 -right-2 bg-white text-red-400 p-1.5 rounded-full shadow-sm border border-slate-100 opacity-0 group-hover:opacity-100 hover:text-red-600 transition-all">
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    </div>
                 ))}
             </div>
          </div>

          <hr className="border-slate-100" />
          
          {/* Certifications */}
          <div>
              <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                      <div className="p-1.5 bg-yellow-100 rounded-lg text-yellow-600"><Award className="w-4 h-4"/></div>
                      Certifications
                  </h2>
                  <button onClick={addCertification} className="text-xs font-bold text-yellow-600 bg-yellow-50 px-3 py-1.5 rounded-lg hover:bg-yellow-100 transition-colors flex items-center gap-1">
                      <Plus className="w-3 h-3" /> Add
                  </button>
              </div>
              <div className="space-y-4">
                  {data.certifications.map((cert) => (
                      <div key={cert.id} className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 relative group transition-all hover:bg-white hover:shadow-sm">
                          <div className="grid grid-cols-1 gap-3 mb-2">
                              <input className="bg-transparent border-b border-slate-200 focus:border-yellow-500 outline-none p-1 text-sm font-bold text-slate-700" placeholder="Certification Name" value={cert.name} onChange={(e) => updateCertification(cert.id, 'name', e.target.value)} />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                              <input className="bg-transparent border-b border-slate-200 focus:border-yellow-500 outline-none p-1 text-xs text-slate-500" placeholder="Issuing Organization" value={cert.issuer} onChange={(e) => updateCertification(cert.id, 'issuer', e.target.value)} />
                              <input className="bg-transparent border-b border-slate-200 focus:border-yellow-500 outline-none p-1 text-xs text-slate-500" placeholder="Year" value={cert.year} onChange={(e) => updateCertification(cert.id, 'year', e.target.value)} />
                          </div>
                          <button onClick={() => removeCertification(cert.id)} className="absolute -top-2 -right-2 bg-white text-red-400 p-1.5 rounded-full shadow-sm border border-slate-100 opacity-0 group-hover:opacity-100 hover:text-red-600 transition-all">
                              <Trash2 className="w-3.5 h-3.5" />
                          </button>
                      </div>
                  ))}
              </div>
          </div>
          
           <hr className="border-slate-100" />

          {/* Skills */}
          <div>
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
               <div className="p-1.5 bg-orange-100 rounded-lg text-orange-600"><Code2 className="w-4 h-4"/></div>
               Skills
            </h2>
            <textarea
              className="w-full p-4 bg-slate-50/50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none text-sm text-slate-600 resize-none h-24"
              placeholder="Java, Python, React, Leadership, Public Speaking..."
              value={data.skills}
              onChange={(e) => handleInputChange('skills', e.target.value)}
            />
          </div>

          <hr className="border-slate-100" />
          
          {/* Summary Generator */}
          <div className="relative">
             <div className="flex justify-between items-center mb-2">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <div className="p-1.5 bg-pink-100 rounded-lg text-pink-600"><Layout className="w-4 h-4"/></div>
                    Summary
                </h2>
                <button 
                    onClick={handleGenerateSummary}
                    disabled={loadingField === 'summary'}
                    className="text-xs font-bold text-pink-600 bg-pink-50 px-3 py-1.5 rounded-lg hover:bg-pink-100 transition-colors flex items-center gap-1"
                >
                    {loadingField === 'summary' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    Generate
                </button>
             </div>
             <textarea
              className="w-full p-4 bg-slate-50/50 border border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none text-sm text-slate-600 resize-none h-32 leading-relaxed"
              placeholder="A brief summary will appear here..."
              value={data.summary}
              onChange={(e) => handleInputChange('summary', e.target.value)}
            />
             <button 
                onClick={() => handlePolish(data.summary, 'summary')}
                className="absolute bottom-3 right-3 text-xs bg-gradient-to-r from-pink-500 to-rose-500 text-white px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-sm hover:shadow-md transition-all"
                disabled={loadingField === 'summary'}
             >
                 <Wand2 className="w-3 h-3" /> Polish
             </button>
          </div>
        </div>
      </div>

      {/* RIGHT: Preview Section */}
      <div className="lg:col-span-7 sticky top-24 h-[calc(100vh-8rem)]">
        <div className="h-full flex flex-col">
            {/* Toolbar */}
            <div className="mb-4 flex justify-between items-center bg-white/60 backdrop-blur-md p-3 rounded-2xl border border-white/50 shadow-sm">
                <div className="flex items-center gap-2 px-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Live Preview</span>
                </div>
                <button
                    onClick={handleDownloadPdf}
                    disabled={isDownloading}
                    className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-slate-900/20 hover:bg-slate-800 transition-all flex items-center gap-2 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {isDownloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                    Download PDF
                </button>
            </div>

            {/* Resume Container */}
            <div className="flex-1 overflow-hidden rounded-xl border border-slate-200/60 shadow-2xl shadow-slate-200/50 bg-slate-200/50 relative group">
                {/* Scrollable Area */}
                <div className="absolute inset-0 overflow-y-auto custom-scrollbar p-8 flex justify-center">
                    <div 
                        id="resume-preview" 
                        className="w-[210mm] min-h-[297mm] bg-white shadow-sm origin-top transition-transform duration-300 mx-auto"
                        style={{ transform: 'scale(1)' }} // Scale handled by container query if needed, or fixed width
                    >
                        {selectedTemplate === 'modern' && renderModern()}
                        {selectedTemplate === 'classic' && renderClassic()}
                        {selectedTemplate === 'professional' && renderProfessional()}
                    </div>
                </div>
            </div>
            
            <div className="mt-4 text-center">
                 <p className="text-xs font-medium text-slate-400">Pro Tip: Use <span className="font-bold text-slate-600">Ctrl + P</span> to print if download fails.</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
