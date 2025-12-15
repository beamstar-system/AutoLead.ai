import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { 
  Users, 
  Zap, 
  Send, 
  RefreshCw, 
  TrendingUp, 
  DollarSign, 
  Search, 
  CheckCircle, 
  MoreHorizontal,
  Mail,
  ArrowRight,
  Bot,
  Loader2,
  BarChart3
} from "lucide-react";

// --- Types ---

interface Lead {
  id: string;
  name: string;
  role: string;
  company: string;
  email: string;
  revenue: string;
  painPoint: string;
  leadScore: number; // 0-100
  status: 'new' | 'contacted' | 'converted';
}

interface GeneratedEmail {
  subject: string;
  body: string;
}

// --- API Helper ---

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

async function generateLeadsFromGemini(niche: string): Promise<Lead[]> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate 5 realistic, high-value B2B sales leads for a company selling services to: ${niche}. 
      Make them look real but they should be fictional. 
      Include a specific pain point that a service provider could solve.
      The lead score should be between 60 and 99.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              role: { type: Type.STRING },
              company: { type: Type.STRING },
              email: { type: Type.STRING },
              revenue: { type: Type.STRING, description: "Annual revenue estimate, e.g. '$5M'" },
              painPoint: { type: Type.STRING, description: "A short description of their business problem" },
              leadScore: { type: Type.INTEGER }
            },
            required: ["name", "role", "company", "email", "revenue", "painPoint", "leadScore"]
          }
        }
      }
    });

    const data = JSON.parse(response.text || "[]");
    return data.map((item: any, index: number) => ({
      ...item,
      id: crypto.randomUUID(),
      status: 'new'
    }));
  } catch (error) {
    console.error("Failed to generate leads", error);
    return [];
  }
}

async function generateOutreachEmail(lead: Lead, niche: string): Promise<GeneratedEmail> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Write a short, punchy, high-conversion cold email to ${lead.name} at ${lead.company}.
      Target Industry: ${niche}.
      Their Pain Point: ${lead.painPoint}.
      My goal: Sell them an automated solution to fix this.
      Keep it under 150 words.
      Return JSON with 'subject' and 'body'.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            body: { type: Type.STRING }
          },
          required: ["subject", "body"]
        }
      }
    });

    return JSON.parse(response.text || '{"subject": "Error", "body": "Could not generate email."}');
  } catch (error) {
    console.error("Failed to generate email", error);
    return { subject: "Error", body: "Please try again." };
  }
}

// --- Components ---

const Header = () => (
  <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
    <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
      <div className="flex items-center space-x-2">
        <div className="bg-brand-500 p-1.5 rounded-lg">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          AutoLead<span className="text-brand-400">.ai</span>
        </span>
      </div>
      <div className="flex items-center space-x-6">
        <nav className="hidden md:flex space-x-6 text-sm font-medium text-slate-400">
          <a href="#" className="hover:text-white transition">Dashboard</a>
          <a href="#" className="hover:text-white transition">Campaigns</a>
          <a href="#" className="hover:text-white transition">Integrations</a>
        </nav>
        <div className="w-8 h-8 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center">
          <Users className="w-4 h-4 text-slate-300" />
        </div>
      </div>
    </div>
  </header>
);

const LandingHero = ({ onSearch }: { onSearch: (niche: string) => void }) => {
  const [input, setInput] = useState("");

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
      <div className="mb-6 inline-flex items-center px-3 py-1 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 text-xs font-medium uppercase tracking-wider">
        <Bot className="w-3 h-3 mr-2" />
        AI-Powered Sales Engine
      </div>
      <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-6">
        Sell Leads on <span className="text-brand-500">Autopilot</span>
      </h1>
      <p className="text-lg text-slate-400 max-w-2xl mb-10">
        Stop cold calling. Enter your target niche, and let our AI generate, qualify, and contact high-value leads automatically.
      </p>
      
      <div className="w-full max-w-md relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-brand-600 to-blue-600 rounded-lg blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
        <form 
          onSubmit={(e) => { e.preventDefault(); if(input) onSearch(input); }}
          className="relative flex bg-slate-900 rounded-lg p-2 border border-slate-700 shadow-2xl"
        >
          <input
            type="text"
            className="flex-1 bg-transparent border-none outline-none text-white px-4 placeholder-slate-500"
            placeholder="e.g. Dentists in New York"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button 
            type="submit"
            className="bg-brand-600 hover:bg-brand-500 text-white px-6 py-2 rounded-md font-medium transition flex items-center"
          >
            Start
            <ArrowRight className="w-4 h-4 ml-2" />
          </button>
        </form>
      </div>
      
      <div className="mt-12 flex space-x-8 text-slate-500 text-sm">
        <div className="flex items-center"><CheckCircle className="w-4 h-4 mr-2 text-brand-500" /> Auto-Data Scraping</div>
        <div className="flex items-center"><CheckCircle className="w-4 h-4 mr-2 text-brand-500" /> AI Email Writing</div>
        <div className="flex items-center"><CheckCircle className="w-4 h-4 mr-2 text-brand-500" /> Instant Qualification</div>
      </div>
    </div>
  );
};

const LeadCard: React.FC<{ lead: Lead, isSelected: boolean, onClick: () => void }> = ({ lead, isSelected, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
        isSelected 
          ? 'bg-brand-900/10 border-brand-500/50 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
          : 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-800 hover:border-slate-600'
      }`}
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-semibold text-white">{lead.name}</h3>
          <p className="text-sm text-slate-400">{lead.role} @ {lead.company}</p>
        </div>
        <div className={`px-2 py-1 rounded text-xs font-bold ${
          lead.leadScore > 80 ? 'bg-brand-500/20 text-brand-400' : 'bg-yellow-500/20 text-yellow-400'
        }`}>
          {lead.leadScore} Score
        </div>
      </div>
      
      <div className="flex items-center justify-between mt-4">
        <span className="text-xs text-slate-500 bg-slate-900/50 px-2 py-1 rounded">
          {lead.revenue} Rev
        </span>
        {lead.status === 'contacted' ? (
           <span className="flex items-center text-xs text-brand-400">
             <CheckCircle className="w-3 h-3 mr-1" /> Contacted
           </span>
        ) : (
          <span className="text-xs text-slate-500">
             Pending
          </span>
        )}
      </div>
    </div>
  );
};

const Dashboard = ({ niche, leads, setLeads, onReset }: { niche: string, leads: Lead[], setLeads: React.Dispatch<React.SetStateAction<Lead[]>>, onReset: () => void }) => {
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(leads[0]?.id || null);
  const [emailDraft, setEmailDraft] = useState<GeneratedEmail | null>(null);
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [sending, setSending] = useState(false);

  const selectedLead = leads.find(l => l.id === selectedLeadId) || null;

  useEffect(() => {
    if (selectedLead && selectedLead.status === 'new') {
      // Auto-generate draft when selecting a new lead
      setLoadingEmail(true);
      generateOutreachEmail(selectedLead, niche).then(email => {
        setEmailDraft(email);
        setLoadingEmail(false);
      });
    } else {
      setEmailDraft(null);
    }
  }, [selectedLeadId, niche]);

  const handleSend = () => {
    if (!selectedLead) return;
    setSending(true);
    // Simulate sending delay
    setTimeout(() => {
      setLeads(prev => prev.map(l => l.id === selectedLead.id ? { ...l, status: 'contacted' } : l));
      setSending(false);
    }, 1500);
  };

  const revenuePotential = leads.reduce((acc, curr) => acc + (parseInt(curr.revenue.replace(/\D/g, '')) || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Dashboard Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center">
            Campaign: <span className="text-brand-400 ml-2">{niche}</span>
          </h2>
          <p className="text-slate-400 text-sm mt-1">Found {leads.length} leads with high intent</p>
        </div>
        <div className="flex space-x-3 mt-4 md:mt-0">
          <button onClick={onReset} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition text-sm font-medium">
            Change Niche
          </button>
          <button className="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-500 transition text-sm font-medium flex items-center">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh Leads
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-slate-800/40 border border-slate-700 p-4 rounded-xl flex items-center">
          <div className="p-3 bg-blue-500/10 rounded-lg mr-4">
            <Users className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <div className="text-slate-400 text-xs uppercase font-semibold">Total Leads</div>
            <div className="text-2xl font-bold text-white">{leads.length}</div>
          </div>
        </div>
        <div className="bg-slate-800/40 border border-slate-700 p-4 rounded-xl flex items-center">
          <div className="p-3 bg-brand-500/10 rounded-lg mr-4">
            <DollarSign className="w-6 h-6 text-brand-400" />
          </div>
          <div>
            <div className="text-slate-400 text-xs uppercase font-semibold">Est. Pipeline Value</div>
            <div className="text-2xl font-bold text-white">${revenuePotential}M+</div>
          </div>
        </div>
        <div className="bg-slate-800/40 border border-slate-700 p-4 rounded-xl flex items-center">
          <div className="p-3 bg-purple-500/10 rounded-lg mr-4">
            <BarChart3 className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <div className="text-slate-400 text-xs uppercase font-semibold">Avg Lead Score</div>
            <div className="text-2xl font-bold text-white">
              {Math.round(leads.reduce((acc, l) => acc + l.leadScore, 0) / leads.length)}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Left: Lead List */}
        <div className="lg:col-span-1 flex flex-col bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-800 bg-slate-800/30">
            <h3 className="font-semibold text-white">Lead Queue</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
            {leads.map(lead => (
              <LeadCard 
                key={lead.id} 
                lead={lead} 
                isSelected={selectedLeadId === lead.id}
                onClick={() => setSelectedLeadId(lead.id)}
              />
            ))}
          </div>
        </div>

        {/* Right: Lead Detail & Action */}
        <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800 rounded-xl flex flex-col overflow-hidden">
          {selectedLead ? (
            <>
              {/* Lead Info Header */}
              <div className="p-6 border-b border-slate-800">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold text-white">{selectedLead.name}</h2>
                    <div className="flex items-center text-slate-400 mt-1">
                      <span className="font-medium text-slate-300 mr-2">{selectedLead.role}</span>
                      <span>at {selectedLead.company}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-slate-500">Contact Email</div>
                    <div className="text-white font-mono text-sm">{selectedLead.email}</div>
                  </div>
                </div>
                
                <div className="mt-6 bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                  <div className="text-xs font-semibold text-brand-400 uppercase tracking-wide mb-2 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Identified Pain Point
                  </div>
                  <p className="text-slate-300">{selectedLead.painPoint}</p>
                </div>
              </div>

              {/* Action Area */}
              <div className="flex-1 bg-slate-950/30 p-6 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-white flex items-center">
                    <Mail className="w-4 h-4 mr-2 text-slate-400" />
                    Auto-Drafted Outreach
                  </h3>
                  {selectedLead.status === 'contacted' && (
                    <span className="bg-green-500/10 text-green-500 px-3 py-1 rounded-full text-xs font-medium border border-green-500/20">
                      Message Sent
                    </span>
                  )}
                </div>

                {loadingEmail ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-500 space-y-3">
                    <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
                    <p>AI is analyzing {selectedLead.company}...</p>
                  </div>
                ) : selectedLead.status === 'contacted' ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                     <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                       <CheckCircle className="w-8 h-8 text-brand-500" />
                     </div>
                     <p className="text-lg text-white font-medium">Outreach Complete</p>
                     <p className="text-sm">Moved to follow-up queue.</p>
                  </div>
                ) : emailDraft ? (
                  <div className="flex-1 flex flex-col">
                    <div className="flex-1 bg-slate-800/50 rounded-lg border border-slate-700 p-4 space-y-3 mb-4">
                       <div>
                         <span className="text-xs text-slate-500 block mb-1">Subject</span>
                         <div className="text-white font-medium">{emailDraft.subject}</div>
                       </div>
                       <div className="h-px bg-slate-700/50"></div>
                       <div>
                         <span className="text-xs text-slate-500 block mb-1">Body</span>
                         <div className="text-slate-300 text-sm whitespace-pre-wrap leading-relaxed">
                           {emailDraft.body}
                         </div>
                       </div>
                    </div>
                    <div className="flex justify-end space-x-3">
                      <button className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition text-sm font-medium">
                        Regenerate
                      </button>
                      <button 
                        onClick={handleSend}
                        disabled={sending}
                        className="px-6 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-500 transition text-sm font-medium flex items-center shadow-lg shadow-brand-500/20"
                      >
                        {sending ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4 mr-2" />
                            Approve & Send Auto-Mail
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-slate-500">
                    Select a lead to generate outreach.
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500">
              Select a lead from the queue to view details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const LoadingState = ({ niche }: { niche: string }) => (
  <div className="flex flex-col items-center justify-center min-h-[60vh]">
    <div className="relative">
      <div className="w-16 h-16 border-4 border-slate-700 border-t-brand-500 rounded-full animate-spin"></div>
      <div className="absolute inset-0 flex items-center justify-center">
        <Bot className="w-6 h-6 text-brand-500" />
      </div>
    </div>
    <h2 className="mt-8 text-xl font-bold text-white">Scraping Niche: {niche}</h2>
    <p className="text-slate-400 mt-2 text-center max-w-md">
      Our AI agents are crawling databases, verifying emails, and calculating lead scores...
    </p>
    <div className="mt-8 w-64 h-1.5 bg-slate-800 rounded-full overflow-hidden">
      <div className="h-full bg-brand-500 animate-[pulse-glow_1s_infinite] w-1/2 rounded-full transform translate-x-[-100%] animate-[slide_1.5s_infinite]"></div>
    </div>
    <style>{`
      @keyframes slide {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(200%); }
      }
    `}</style>
  </div>
);

// --- Main App ---

const App = () => {
  const [niche, setNiche] = useState("");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (query: string) => {
    setNiche(query);
    setLoading(true);
    setHasSearched(true);
    
    // Artificial delay for effect, then fetch
    await new Promise(r => setTimeout(r, 1000));
    const generatedLeads = await generateLeadsFromGemini(query);
    setLeads(generatedLeads);
    setLoading(false);
  };

  const handleReset = () => {
    setHasSearched(false);
    setLeads([]);
    setNiche("");
  };

  return (
    <div className="min-h-screen font-sans selection:bg-brand-500/30">
      <Header />
      
      <main>
        {!hasSearched ? (
          <LandingHero onSearch={handleSearch} />
        ) : loading ? (
          <LoadingState niche={niche} />
        ) : (
          <Dashboard 
            niche={niche} 
            leads={leads} 
            setLeads={setLeads} 
            onReset={handleReset} 
          />
        )}
      </main>
    </div>
  );
};

const root = createRoot(document.getElementById("root")!);
root.render(<App />);