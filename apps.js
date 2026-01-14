import React, { useState, useEffect, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Tooltip,
  useMapEvents,
  Rectangle,
  useMap,
} from "react-leaflet";
import {
  Plus,
  X,
  User,
  Trophy,
  LogOut,
  Search,
  Share2,
  MessageCircle,
  Send,
  MapPin,
  Sparkles,
  Heart,
  Zap,
  Smile,
  BookOpen,
  Dog,
  UserCircle2,
  Trash2,
  Camera,
  Download,
  Info,
  Layers,
  Activity,
  Phone,
  Siren,
  ShieldAlert,
  Building2,
  ExternalLink,
  Megaphone,
  Mail,
  Lock,
  ArrowRight,
  Linkedin,
  Facebook,
  Globe,
  CheckCircle2,
  Gift,
  Navigation2,
  Bell,
} from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./index.js";

// --- Configuração de Ícones Personalizados (Leaflet) ---
const createCustomIcon = (type) => {
  let iconHtml = "";
  let colorClass = "";

  if (type === "pet") {
    iconHtml =
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 5.172C10 3.782 8.423 2.679 6.5 3c-2.823.47-4.113 6.006-4 7 .08.703 1.725 1.722 3.656 1 1.261-.472 1.963-1.454 2.344-2.5"/><path d="M14.267 5.172c0-1.39 1.577-2.493 3.5-2.172 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.963-1.454-2.344-2.5"/><path d="M8 14v.5"/><path d="M16 14v.5"/><path d="M11.25 16.25h1.5L12 17l-.75-.75Z"/><path d="M4.42 11.247A4.377 4.377 0 0 1 12 8a4.377 4.377 0 0 1 7.58 3.247A6.9 6.9 0 0 1 12 19a6.9 6.9 0 0 1-7.58-7.753Z"/></svg>';
    colorClass = "bg-orange-500 border-orange-700";
  } else if (type === "woman") {
    iconHtml =
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="5"/><path d="M3 21v-2a7 7 0 0 1 7-7h4a7 7 0 0 1 7 7v2"/></svg>';
    colorClass = "bg-pink-500 border-pink-700";
  } else if (type === "support") {
    iconHtml =
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 12h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg>';
    colorClass = "bg-indigo-600 border-indigo-800";
  } else if (type === "donation") {
    iconHtml =
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 12v10H4V12"/><path d="M2 7h20v5H2z"/><path d="M12 22V7"/><path d="M12 7c-1.5 0-2.5-1-2.5-2.5S10.5 2 12 2c1 0 1.8.4 2.3 1.1C14.9 2.4 15.7 2 16.7 2c1.5 0 2.5 1 2.5 2.5S18.2 7 16.7 7H12z"/></svg>';
    colorClass = "bg-emerald-600 border-emerald-800";
  } else {
    // Man / Default
    iconHtml =
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>';
    colorClass = "bg-blue-600 border-blue-800";
  }

  return L.divIcon({
    className: "custom-marker",
    html: `<div class="${colorClass} w-8 h-8 rounded-full text-white flex items-center justify-center border-2 shadow-lg transform hover:scale-110 transition-transform">${iconHtml}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

// --- Componente: Mapa de Calor (Grade de Densidade) ---
const DensityHeatmap = ({ markers }) => {
  const GRID_SIZE = 0.008; // Aprox 800m-1km

  const grid = useMemo(() => {
    const map = {};
    markers.forEach((marker) => {
      // Ignora pontos de apoio no heatmap de vulnerabilidade
      if (marker.type === "support") return;

      const latKey = Math.floor(marker.lat / GRID_SIZE);
      const lngKey = Math.floor(marker.lng / GRID_SIZE);
      const key = `${latKey},${lngKey}`;

      if (!map[key]) {
        map[key] = {
          count: 0,
          bounds: [
            [latKey * GRID_SIZE, lngKey * GRID_SIZE],
            [(latKey + 1) * GRID_SIZE, (lngKey + 1) * GRID_SIZE],
          ],
        };
      }
      map[key].count++;
    });
    return Object.values(map);
  }, [markers]);

  return (
    <>
      {grid.map((cell, idx) => {
        let color = "transparent";
        let fillColor = "transparent";
        let opacity = 0;

        if (cell.count > 0) {
          if (cell.count <= 10) {
            color = "#22c55e"; // Green
            fillColor = "#4ade80";
            opacity = 0.4;
          } else if (cell.count <= 100) {
            color = "#eab308"; // Yellow
            fillColor = "#facc15";
            opacity = 0.5;
          } else {
            color = "#ef4444"; // Red
            fillColor = "#f87171";
            opacity = 0.6;
          }
        }

        return (
          <Rectangle
            key={idx}
            bounds={cell.bounds}
            pathOptions={{ color, fillColor, fillOpacity: opacity, weight: 1 }}
          >
            <Tooltip direction="center" permanent={false} className="font-bold">
              {cell.count} vulneráveis nesta área
            </Tooltip>
          </Rectangle>
        );
      })}
    </>
  );
};

// --- Componente: Menu SOS / Ajuda ---
const SOSMenu = ({ onClose, center }) => {
  const openGoogleMapsSearch = (query) => {
    const lat = center ? center.lat : -23.5505;
    const lng = center ? center.lng : -46.6333;
    window.open(
      `https://www.google.com/maps/search/${query}/@${lat},${lng},14z`,
      "_blank"
    );
  };

  return (
    <div className="fixed inset-0 bg-red-900/80 flex items-center justify-center z-[1000] p-4 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="bg-red-600 p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Siren size={32} className="animate-pulse" />
            <h2 className="text-2xl font-bold">Central de Ajuda</h2>
          </div>
          <button
            onClick={onClose}
            className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Emergência Rápida */}
          <div>
            <h3 className="text-sm font-bold text-gray-500 uppercase mb-3 flex items-center gap-2">
              <Phone size={16} /> Telefones de Emergência
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  number: "190",
                  label: "Polícia Militar",
                  color: "bg-gray-800",
                },
                {
                  number: "192",
                  label: "SAMU (Ambulância)",
                  color: "bg-red-600",
                },
                { number: "193", label: "Bombeiros", color: "bg-red-700" },
                {
                  number: "180",
                  label: "Central da Mulher",
                  color: "bg-pink-600",
                },
                {
                  number: "100",
                  label: "Direitos Humanos",
                  color: "bg-orange-600",
                },
              ].map((item) => (
                <a
                  key={item.number}
                  href={`tel:${item.number}`}
                  className={`${item.color} text-white p-4 rounded-xl flex items-center justify-between shadow-lg hover:opacity-90 transition-opacity`}
                >
                  <span className="font-bold">{item.label}</span>
                  <span className="text-xl font-black">{item.number}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Encontrar Ajuda Próxima */}
          <div>
            <h3 className="text-sm font-bold text-gray-500 uppercase mb-3 flex items-center gap-2">
              <MapPin size={16} /> Encontrar Perto de Você (Google Maps)
            </h3>
            <div className="space-y-2">
              <button
                onClick={() => openGoogleMapsSearch("Delegacia da Mulher")}
                className="w-full bg-pink-50 text-pink-700 p-4 rounded-xl flex items-center justify-between font-bold border border-pink-100 hover:bg-pink-100"
              >
                <span className="flex items-center gap-2">
                  <ShieldAlert size={20} /> Delegacia da Mulher
                </span>
                <ExternalLink size={18} />
              </button>

              <button
                onClick={() => openGoogleMapsSearch("Conselho Tutelar")}
                className="w-full bg-blue-50 text-blue-700 p-4 rounded-xl flex items-center justify-between font-bold border border-blue-100 hover:bg-blue-100"
              >
                <span className="flex items-center gap-2">
                  <UserCircle2 size={20} /> Conselho Tutelar
                </span>
                <ExternalLink size={18} />
              </button>

              <button
                onClick={() => openGoogleMapsSearch("ONG Proteção Animal")}
                className="w-full bg-orange-50 text-orange-700 p-4 rounded-xl flex items-center justify-between font-bold border border-orange-100 hover:bg-orange-100"
              >
                <span className="flex items-center gap-2">
                  <Dog size={20} /> ONGs Causa Animal
                </span>
                <ExternalLink size={18} />
              </button>

              <button
                onClick={() =>
                  openGoogleMapsSearch("Assistência Social CRAS CREAS")
                }
                className="w-full bg-green-50 text-green-700 p-4 rounded-xl flex items-center justify-between font-bold border border-green-100 hover:bg-green-100"
              >
                <span className="flex items-center gap-2">
                  <Building2 size={20} /> Assistência Social (CRAS/CREAS)
                </span>
                <ExternalLink size={18} />
              </button>
            </div>
          </div>

          <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200 text-yellow-800 text-sm flex items-start gap-3">
            <Info size={20} className="shrink-0 mt-0.5" />
            <p>
              Use estes recursos com responsabilidade. Em caso de perigo
              iminente, ligue sempre para o 190.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Componente: Tela de Perfil ---
const ProfileScreen = ({ user, isSelf, onUpdateUser, onBack, allUsers }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ ...user });
  const [newComment, setNewComment] = useState("");

  const handleSave = () => {
    onUpdateUser(formData);
    setIsEditing(false);
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const comment = {
      id: Date.now(),
      text: newComment,
      author: "Anônimo (Visitante)",
      date: new Date().toISOString(),
    };

    const updatedUser = {
      ...user,
      profileComments: [...(user.profileComments || []), comment],
    };

    onUpdateUser(updatedUser);
    setNewComment("");
  };

  return (
    <div className="h-full bg-gray-50 overflow-y-auto pb-20 animate-in">
      <div className="h-40 bg-gradient-to-r from-blue-600 to-indigo-700 relative">
        <button
          onClick={onBack}
          className="absolute top-4 left-4 bg-white/20 p-2 rounded-full text-white hover:bg-white/30"
        >
          <LogOut className="rotate-180" size={20} /> Voltar
        </button>
      </div>

      <div className="px-6 -mt-16">
        <div className="relative inline-block">
          <div className="w-32 h-32 rounded-full border-4 border-white bg-white shadow-lg overflow-hidden flex items-center justify-center">
            {formData.photoUrl ? (
              <img
                src={formData.photoUrl}
                alt="Perfil"
                className="w-full h-full object-cover"
              />
            ) : (
              <UserCircle2 size={80} className="text-gray-300" />
            )}
          </div>
          {isSelf && isEditing && (
            <div className="absolute bottom-2 right-2 bg-blue-600 text-white p-2 rounded-full cursor-pointer shadow">
              <Camera size={16} />
            </div>
          )}
        </div>

        <div className="mt-4">
          <div className="flex justify-between items-start">
            <div>
              {isEditing ? (
                <input
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="text-2xl font-bold border-b border-blue-500 outline-none bg-transparent"
                />
              ) : (
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  {user.name}
                  {user.type === "company" && (
                    <Zap size={20} className="text-yellow-500 fill-current" />
                  )}
                </h1>
              )}
              <p className="text-gray-500 text-sm">
                {user.type === "company" ? "Empresa Parceira" : "Voluntário"}
              </p>
            </div>

            {isSelf && (
              <button
                onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
                className={`px-4 py-2 rounded-lg font-bold text-sm ${
                  isEditing
                    ? "bg-green-600 text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
              >
                {isEditing ? "Salvar" : "Editar Perfil"}
              </button>
            )}
          </div>

          <div className="mt-6 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
              <Info size={18} className="text-blue-600" /> Sobre
            </h3>
            {isEditing ? (
              <textarea
                value={formData.bio || ""}
                onChange={(e) =>
                  setFormData({ ...formData, bio: e.target.value })
                }
                className="w-full p-2 border rounded-lg text-sm"
                rows={4}
                placeholder="Conte sobre sua missão, horário de funcionamento ou como ajuda..."
              />
            ) : (
              <p className="text-gray-600 text-sm leading-relaxed">
                {user.bio || "Este usuário ainda não escreveu uma biografia."}
              </p>
            )}

            {isEditing && (
              <div className="mt-4 pt-4 border-t">
                <label className="text-xs font-bold text-gray-500 uppercase">
                  URL da Foto de Perfil
                </label>
                <input
                  value={formData.photoUrl || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, photoUrl: e.target.value })
                  }
                  className="w-full p-2 bg-gray-50 rounded text-xs mt-1"
                  placeholder="https://..."
                />
              </div>
            )}
          </div>

          <div className="mt-4 flex gap-2">
            {user.photoUrl && (
              <a
                href={user.photoUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 bg-blue-50 text-blue-700 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-blue-100 transition-colors"
              >
                <Download size={18} /> Baixar Foto
              </a>
            )}
            <div className="flex-1 bg-yellow-50 text-yellow-700 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2">
              <Trophy size={18} /> {user.points || 0} Pontos
            </div>
          </div>

          <div className="mt-8 mb-8">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <MessageCircle size={18} className="text-purple-600" />
              Mural de Reconhecimento
            </h3>

            <div className="space-y-3">
              {user.profileComments?.map((comment) => (
                <div
                  key={comment.id}
                  className="bg-white p-3 rounded-lg shadow-sm border border-gray-100"
                >
                  <p className="text-gray-800 text-sm">"{comment.text}"</p>
                  <p className="text-xs text-gray-400 mt-2 text-right">
                    - {comment.author}
                  </p>
                </div>
              ))}
              {(!user.profileComments || user.profileComments.length === 0) && (
                <p className="text-gray-400 text-sm italic">
                  Nenhum comentário ainda.
                </p>
              )}
            </div>

            {!isSelf && (
              <form onSubmit={handleAddComment} className="mt-4 flex gap-2">
                <input
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="flex-1 border rounded-lg px-3 py-2 text-sm"
                  placeholder="Deixe um elogio para este ajudante..."
                />
                <button
                  type="submit"
                  className="bg-purple-600 text-white p-2 rounded-lg"
                >
                  <Send size={18} />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Componente: Modal de Adição ---
const AddMarkerModal = ({ location, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: "",
    needs: "",
    type: "man",
    photoUrl: "",
    tags: [],
    notes: "",
    contact: "",
    hours: "",
    address: "",
  });

  const toggleTag = (tag) => {
    const tags = formData.tags.includes(tag)
      ? formData.tags.filter((t) => t !== tag)
      : [...formData.tags, tag];
    setFormData({ ...formData, tags });
  };

  // Tags disponíveis baseadas no tipo
  const getTags = () => {
    if (formData.type === "support") {
      return [
        "ONG",
        "Polícia",
        "Hospital",
        "Abrigo",
        "Religioso",
        "Comunitário",
      ];
    }
    if (formData.type === "donation") {
      return [
        "Doar comida",
        "Doar roupas",
        "Doar cobertor",
        "Doar ração",
        "Doar remédio",
        "PIX",
      ];
    }
    return ["Comida", "Água", "Roupas", "Abrigo", "Veterinário", "Remédio"];
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999] p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in max-h-[90vh] overflow-y-auto">
        <div className="p-4 border-b flex justify-between items-center bg-gray-50">
          <h2 className="text-lg font-bold text-gray-800">Adicionar ao Mapa</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(formData);
          }}
          className="p-6 space-y-4"
        >
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">
              Categoria
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  id: "man",
                  label: "Pessoa (Homem)",
                  icon: <User size={20} />,
                },
                {
                  id: "woman",
                  label: "Pessoa (Mulher)",
                  icon: <UserCircle2 size={20} />,
                },
                { id: "pet", label: "Animal", icon: <Dog size={20} /> },
                {
                  id: "support",
                  label: "Ponto de Apoio (ONG/Serviços)",
                  icon: <Building2 size={20} />,
                },
                {
                  id: "donation",
                  label: "Ponto de Doação",
                  icon: <Gift size={20} />,
                },
              ].map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => {
                    setFormData({ ...formData, type: type.id, tags: [] }); // Limpa tags ao mudar tipo
                  }}
                  className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1 transition-all ${
                    formData.type === type.id
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-gray-100 text-gray-400 hover:bg-gray-50"
                  }`}
                >
                  {type.icon}
                  <span className="text-xs font-bold text-center">
                    {type.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">
              Nome / Descrição
            </label>
            <input
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full p-3 bg-gray-50 rounded-xl border outline-none"
              placeholder={
                formData.type === "pet"
                  ? "Ex: Cãozinho Caramelo"
                  : formData.type === "donation"
                  ? "Ex: Ponto de Doação Mercado X"
                  : "Ex: Abrigo Esperança"
              }
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">
              {formData.type === "support"
                ? "Serviços Oferecidos"
                : formData.type === "donation"
                ? "O que doa / aceita"
                : "Necessidades"}
            </label>
            <div className="flex flex-wrap gap-2">
              {getTags().map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    formData.tags.includes(tag)
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-500 border-gray-300"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">
              Observações
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              className="w-full p-3 bg-gray-50 rounded-xl border outline-none text-sm"
              rows={3}
              placeholder={
                formData.type === "donation"
                  ? "Ex: retirar com RG, combinar no WhatsApp..."
                  : "Ex: está perto do mercado, precisa de cobertor..."
              }
            />
          </div>

          {(formData.type === "support" || formData.type === "donation") && (
            <>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">
                  Contato (WhatsApp/Telefone)
                </label>
                <input
                  value={formData.contact}
                  onChange={(e) =>
                    setFormData({ ...formData, contact: e.target.value })
                  }
                  className="w-full p-3 bg-gray-50 rounded-xl border outline-none text-sm"
                  placeholder="Ex: +55 11 99999-9999"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">
                  Horário / Referência
                </label>
                <input
                  value={formData.hours}
                  onChange={(e) =>
                    setFormData({ ...formData, hours: e.target.value })
                  }
                  className="w-full p-3 bg-gray-50 rounded-xl border outline-none text-sm"
                  placeholder="Ex: Seg-Sex 9h-17h"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">
                  Endereço (opcional)
                </label>
                <input
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  className="w-full p-3 bg-gray-50 rounded-xl border outline-none text-sm"
                  placeholder="Rua, número, cidade"
                />
              </div>
            </>
          )}

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">
              Foto (URL opcional)
            </label>
            <input
              value={formData.photoUrl}
              onChange={(e) =>
                setFormData({ ...formData, photoUrl: e.target.value })
              }
              className="w-full p-3 bg-gray-50 rounded-xl border outline-none text-xs"
              placeholder="https://..."
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl shadow-lg hover:bg-blue-700"
          >
            Salvar no Mapa
          </button>
        </form>
      </div>
    </div>
  );
};

// --- Componente: Tela de Autenticação (Login/Registro) ---
const AuthScreen = ({ onLogin }) => {
  const [authView, setAuthView] = useState("login"); // login, register, forgot
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Simulação de delay de rede
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setLoading(false);

    if (authView === "forgot") {
      setEmailSent(true);
      return;
    }

    // Login/Register sucesso
    onLogin({
      name: formData.name || formData.email.split("@")[0],
      email: formData.email,
      type: "person",
    });
  };

  const SocialButton = ({ icon: Icon, label, color, onClick }) => (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center justify-center gap-3 py-3 rounded-xl border-2 font-bold transition-transform active:scale-95 ${color}`}
    >
      <Icon size={20} />
      <span>{label}</span>
    </button>
  );

  const handleSocialLogin = (provider) => {
    setLoading(true);
    setTimeout(() => {
      onLogin({
        name: `Usuário ${provider}`,
        email: `user@${provider.toLowerCase()}.com`,
        type: "person",
      });
    }, 1000);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 flex items-center justify-center p-4 animate-in fade-in duration-500">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Visual */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-8 text-center relative overflow-hidden shrink-0">
          <div className="absolute inset-0 bg-white/10 backdrop-blur-[2px]"></div>
          <div className="relative z-10">
            <div className="bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-md shadow-inner border border-white/30">
              <Heart size={32} className="text-white fill-white" />
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Mão Amiga
            </h1>
            <p className="text-blue-100 font-medium text-sm mt-1">
              Conectando quem precisa a quem ajuda.
            </p>
          </div>

          {/* Círculos decorativos */}
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-purple-500/30 rounded-full blur-2xl"></div>
        </div>

        {/* Conteúdo Scrollável */}
        <div className="p-8 flex-1 overflow-y-auto">
          {emailSent ? (
            <div className="text-center py-8 animate-in zoom-in">
              <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={40} />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                Email Enviado!
              </h3>
              <p className="text-gray-500 mb-6">
                Verifique sua caixa de entrada para redefinir sua senha.
              </p>
              <button
                onClick={() => {
                  setEmailSent(false);
                  setAuthView("login");
                }}
                className="text-blue-600 font-bold hover:underline"
              >
                Voltar para o Login
              </button>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                {authView === "login" && "Bem-vindo de volta!"}
                {authView === "register" && "Crie sua conta"}
                {authView === "forgot" && "Recuperar senha"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                {authView === "register" && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1">
                      Nome Completo
                    </label>
                    <div className="relative">
                      <User
                        className="absolute left-4 top-3.5 text-gray-400"
                        size={20}
                      />
                      <input
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        placeholder="Seu nome"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase ml-1">
                    Email
                  </label>
                  <div className="relative">
                    <Mail
                      className="absolute left-4 top-3.5 text-gray-400"
                      size={20}
                    />
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      placeholder="seu@email.com"
                    />
                  </div>
                </div>

                {authView !== "forgot" && (
                  <div className="space-y-1">
                    <div className="flex justify-between items-center ml-1">
                      <label className="text-xs font-bold text-gray-500 uppercase">
                        Senha
                      </label>
                      {authView === "login" && (
                        <button
                          type="button"
                          onClick={() => setAuthView("forgot")}
                          className="text-xs font-bold text-blue-600 hover:underline"
                        >
                          Esqueceu?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock
                        className="absolute left-4 top-3.5 text-gray-400"
                        size={20}
                      />
                      <input
                        type="password"
                        required
                        value={formData.password}
                        onChange={(e) =>
                          setFormData({ ...formData, password: e.target.value })
                        }
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
                  ) : (
                    <>
                      {authView === "login" && "Entrar na Conta"}
                      {authView === "register" && "Criar Conta Grátis"}
                      {authView === "forgot" && "Enviar Link"}
                      {!loading && <ArrowRight size={20} />}
                    </>
                  )}
                </button>
              </form>

              {authView === "login" && (
                <>
                  <div className="relative my-8">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-200"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">
                        Ou continue com
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <SocialButton
                      icon={Linkedin}
                      label="LinkedIn"
                      color="border-blue-100 text-blue-700 hover:bg-blue-50"
                      onClick={() => handleSocialLogin("LinkedIn")}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <SocialButton
                        icon={Globe}
                        label="Google"
                        color="border-gray-100 text-gray-600 hover:bg-gray-50"
                        onClick={() => handleSocialLogin("Google")}
                      />
                      <SocialButton
                        icon={Facebook}
                        label="Facebook"
                        color="border-blue-100 text-blue-800 hover:bg-blue-50"
                        onClick={() => handleSocialLogin("Facebook")}
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="mt-8 text-center">
                <p className="text-gray-600">
                  {authView === "login"
                    ? "Não tem uma conta?"
                    : "Já tem uma conta?"}
                  <button
                    onClick={() =>
                      setAuthView(authView === "login" ? "register" : "login")
                    }
                    className="ml-2 font-bold text-blue-600 hover:underline"
                  >
                    {authView === "login" ? "Cadastre-se" : "Fazer Login"}
                  </button>
                </p>
                {authView === "forgot" && (
                  <button
                    onClick={() => setAuthView("login")}
                    className="mt-4 font-bold text-gray-500 hover:text-gray-700"
                  >
                    Voltar
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Componente Principal ---
export default function App() {
  const [view, setView] = useState("auth"); // auth, map, profile
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [markers, setMarkers] = useState([]);

  const [isAddingMode, setIsAddingMode] = useState(false);
  const [modalLocation, setModalLocation] = useState(null);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showSOS, setShowSOS] = useState(false);
  const [mapCenter, setMapCenter] = useState(null);
  const [showNearby, setShowNearby] = useState(false);
  const [showExpired, setShowExpired] = useState(false);

  const isMarkerExpired = (marker) => {
    if (!marker?.expiresAt) return false;
    const t = new Date(marker.expiresAt).getTime();
    if (Number.isNaN(t)) return false;
    return t < Date.now();
  };

  const visibleMarkers = useMemo(() => {
    return markers.filter((m) => {
      const status = m?.status || "active";
      if (status === "resolved") return false;
      if (showExpired) return true;
      return !isMarkerExpired(m);
    });
  }, [markers, showExpired]);

  useEffect(() => {
    const savedUsers = JSON.parse(localStorage.getItem("app-users")) || [];
    const savedMarkers = JSON.parse(localStorage.getItem("app-markers")) || [];
    setUsers(savedUsers);
    setMarkers(savedMarkers);
  }, []);

  useEffect(() => {
    localStorage.setItem("app-users", JSON.stringify(users));
    localStorage.setItem("app-markers", JSON.stringify(markers));
  }, [users, markers]);

  const handleLogin = (user) => {
    const existing = users.find((u) => u.name === user.name);
    if (existing) {
      setCurrentUser(existing);
    } else {
      const newUser = {
        ...user,
        id: Date.now(),
        points: 0,
        profileComments: [],
      };
      setUsers([...users, newUser]);
      setCurrentUser(newUser);
    }
    setView("map");
  };

  const handleAddMarker = (data) => {
    const nowIso = new Date().toISOString();
    const baseDays =
      data.type === "donation" ? 60 : data.type === "support" ? 180 : 7;
    const expiresAt = new Date(
      Date.now() + baseDays * 24 * 60 * 60 * 1000
    ).toISOString();
    const newMarker = {
      ...data,
      id: Date.now(),
      lat: modalLocation.lat,
      lng: modalLocation.lng,
      createdBy: currentUser.name,
      createdById: currentUser.id,
      timestamp: nowIso,
      status: "active",
      confirmations: 0,
      lastConfirmedAt: nowIso,
      expiresAt,
    };
    setMarkers([...markers, newMarker]);

    // Mais pontos para quem cadastra pontos de apoio
    const pointsToAdd =
      data.type === "support" || data.type === "donation" ? 100 : 50;
    const updatedUser = {
      ...currentUser,
      points: (currentUser.points || 0) + pointsToAdd,
    };
    updateUser(updatedUser);

    setModalLocation(null);
    setIsAddingMode(false);
  };

  const handleDeleteMarker = (markerId) => {
    if (window.confirm("Tem certeza que deseja remover esta marcação?")) {
      setMarkers(markers.filter((m) => m.id !== markerId));
    }
  };

  const handleResolveMarker = (markerId) => {
    const nowIso = new Date().toISOString();
    setMarkers(
      markers.map((m) =>
        m.id === markerId ? { ...m, status: "resolved", resolvedAt: nowIso } : m
      )
    );
  };

  const handleConfirmMarker = (markerId) => {
    const nowIso = new Date().toISOString();
    setMarkers(
      markers.map((m) => {
        if (m.id !== markerId) return m;
        const extensionDays =
          m.type === "support" || m.type === "donation" ? 30 : 3;
        const currentExpiry = m.expiresAt
          ? new Date(m.expiresAt).getTime()
          : Date.now();
        const base = Number.isNaN(currentExpiry)
          ? Date.now()
          : Math.max(currentExpiry, Date.now());
        const nextExpiresAt = new Date(
          base + extensionDays * 24 * 60 * 60 * 1000
        ).toISOString();
        return {
          ...m,
          confirmations: (m.confirmations || 0) + 1,
          lastConfirmedAt: nowIso,
          expiresAt: nextExpiresAt,
        };
      })
    );
  };

  const navigateToMarker = (marker) => {
    const destination = `${marker.lat},${marker.lng}`;
    const fallbackUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      destination
    )}`;

    if (!navigator.geolocation) {
      window.open(fallbackUrl, "_blank");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const origin = `${pos.coords.latitude},${pos.coords.longitude}`;
        const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
          origin
        )}&destination=${encodeURIComponent(destination)}&travelmode=walking`;
        window.open(url, "_blank");
      },
      () => {
        window.open(fallbackUrl, "_blank");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleShare = async (marker) => {
    const text = `Ajuda necessária: ${marker.name} (${(marker.tags || []).join(
      ", "
    )}).`;
    const locationUrl = `https://www.google.com/maps/search/?api=1&query=${marker.lat},${marker.lng}`;
    const fullText = `${text} Localização: ${locationUrl}`;

    // Fallback simples para quando navigator.share não é suportado ou para opções específicas
    const shareOptions = [
      {
        name: "LinkedIn",
        url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
          window.location.href
        )}&summary=${encodeURIComponent(text)}`,
        icon: Linkedin,
      },
      {
        name: "WhatsApp",
        url: `https://wa.me/?text=${encodeURIComponent(fullText)}`,
        icon: MessageCircle,
      },
    ];

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Ajuda no Mão Amiga",
          text: fullText,
          url: window.location.href,
        });
      } catch (err) {
        console.error("Share failed", err);
      }
    } else {
      // Se não tiver share nativo (desktop), copia para clipboard e sugere links
      navigator.clipboard.writeText(fullText);

      // Aqui poderíamos abrir um modal, mas por simplicidade vamos abrir o LinkedIn direto se for desktop
      const linkedinUrl = shareOptions[0].url;
      window.open(linkedinUrl, "_blank");
      alert("Link copiado! Abrindo LinkedIn para compartilhar...");
    }
  };

  const updateUser = (updatedUser) => {
    setCurrentUser(updatedUser);
    setUsers(users.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
  };

  if (view === "auth") {
    return <AuthScreen onLogin={handleLogin} />;
  }

  if (view === "profile") {
    return (
      <ProfileScreen
        user={currentUser}
        isSelf={true}
        onUpdateUser={updateUser}
        onBack={() => setView("map")}
        allUsers={users}
      />
    );
  }

  return (
    <div className="h-screen w-screen relative overflow-hidden font-sans">
      <MapContainer
        center={[-23.5505, -46.6333]}
        zoom={13}
        zoomControl={false}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Camada de Heatmap (Toggle) */}
        {showHeatmap && <DensityHeatmap markers={visibleMarkers} />}

        <MapEvents
          isAdding={isAddingMode}
          onLocationSelect={setModalLocation}
          setCenter={setMapCenter}
        />

        {/* Renderiza marcadores */}
        {visibleMarkers.map((marker) => (
          <Marker
            key={marker.id}
            position={[marker.lat, marker.lng]}
            icon={createCustomIcon(marker.type)}
          >
            <Tooltip
              direction="top"
              offset={[0, -32]}
              opacity={1}
              className="custom-tooltip"
            >
              <div className="w-48 p-1">
                {marker.photoUrl ? (
                  <img
                    src={marker.photoUrl}
                    className="w-full h-32 object-cover rounded-lg mb-2"
                    alt="Foto"
                  />
                ) : (
                  <div className="w-full h-24 bg-gray-100 flex items-center justify-center rounded-lg mb-2 text-gray-400">
                    {marker.type === "pet" ? (
                      <Dog size={40} />
                    ) : marker.type === "support" ? (
                      <Building2 size={40} />
                    ) : marker.type === "donation" ? (
                      <Gift size={40} />
                    ) : (
                      <User size={40} />
                    )}
                  </div>
                )}
                <p className="font-bold text-sm text-gray-800">{marker.name}</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {marker.tags?.map((t) => (
                    <span
                      key={t}
                      className="text-[10px] bg-blue-100 text-blue-800 px-1 rounded"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </Tooltip>

            <Popup>
              <div className="min-w-[200px]">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                  {marker.name}
                  {marker.type === "support" && (
                    <ShieldAlert size={14} className="text-indigo-600" />
                  )}
                  {marker.type === "donation" && (
                    <Gift size={14} className="text-emerald-700" />
                  )}
                </h3>
                <p className="text-xs text-gray-500 mb-2">
                  Adicionado por: {marker.createdBy}
                </p>

                {(marker.notes ||
                  marker.address ||
                  marker.hours ||
                  marker.contact) && (
                  <div className="text-xs text-gray-700 space-y-1 mb-2">
                    {marker.notes && (
                      <div className="bg-gray-50 border rounded-lg p-2">
                        {marker.notes}
                      </div>
                    )}
                    {marker.address && (
                      <div>
                        <span className="font-bold">Endereço:</span>{" "}
                        {marker.address}
                      </div>
                    )}
                    {marker.hours && (
                      <div>
                        <span className="font-bold">Horário:</span>{" "}
                        {marker.hours}
                      </div>
                    )}
                    {marker.contact && (
                      <div>
                        <span className="font-bold">Contato:</span>{" "}
                        {marker.contact}
                      </div>
                    )}
                  </div>
                )}

                <div className="text-[11px] text-gray-500 mb-2">
                  Confirmações: {marker.confirmations || 0}
                  {marker.expiresAt
                    ? ` • Válido até: ${new Date(
                        marker.expiresAt
                      ).toLocaleDateString()}`
                    : ""}
                </div>

                <button
                  onClick={() => navigateToMarker(marker)}
                  className="w-full mb-2 bg-blue-50 text-blue-700 text-xs font-bold py-2 rounded flex items-center justify-center gap-1 hover:bg-blue-100"
                >
                  <Navigation2 size={12} /> Ir até
                </button>

                <button
                  onClick={() => handleConfirmMarker(marker.id)}
                  className="w-full mb-2 bg-amber-50 text-amber-800 text-xs font-bold py-2 rounded flex items-center justify-center gap-1 hover:bg-amber-100"
                >
                  <Sparkles size={12} /> Confirmar que ainda está ativo
                </button>

                <button
                  onClick={() => handleShare(marker)}
                  className="w-full mb-2 bg-green-50 text-green-700 text-xs font-bold py-2 rounded flex items-center justify-center gap-1 hover:bg-green-100"
                >
                  <Share2 size={12} /> Compartilhar Local
                </button>

                {marker.createdById === currentUser.id && (
                  <div className="space-y-2">
                    <button
                      onClick={() => handleResolveMarker(marker.id)}
                      className="w-full bg-emerald-50 text-emerald-700 text-xs font-bold py-2 rounded flex items-center justify-center gap-1 hover:bg-emerald-100"
                    >
                      <CheckCircle2 size={12} /> Marcar como resolvido
                    </button>
                    <button
                      onClick={() => handleDeleteMarker(marker.id)}
                      className="w-full bg-red-50 text-red-600 text-xs font-bold py-2 rounded flex items-center justify-center gap-1 hover:bg-red-100"
                    >
                      <Trash2 size={12} /> Excluir Marcação
                    </button>
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Header */}
      <div className="absolute top-4 left-4 right-4 z-[500] flex justify-between items-start pointer-events-none">
        <div
          className="bg-white/90 backdrop-blur p-2 rounded-xl shadow-lg pointer-events-auto flex items-center gap-3 cursor-pointer hover:bg-white transition-colors"
          onClick={() => setView("profile")}
        >
          <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
            <User size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-500">Meu Perfil</p>
            <p className="text-sm font-bold text-gray-800 leading-none">
              {currentUser.name}
            </p>
          </div>
        </div>

        <div className="flex gap-2 pointer-events-auto">
          <button
            onClick={() => setShowNearby(true)}
            className="bg-white text-gray-700 p-3 rounded-xl shadow-lg hover:bg-gray-50"
            title="Perto de mim / Alertas"
          >
            <Bell size={20} />
          </button>

          <button
            onClick={() => setShowExpired((v) => !v)}
            className={`p-3 rounded-xl shadow-lg transition-colors ${
              showExpired
                ? "bg-amber-500 text-white"
                : "bg-white text-gray-700 hover:bg-gray-50"
            }`}
            title={showExpired ? "Ocultar expirados" : "Mostrar expirados"}
          >
            <Megaphone size={20} />
          </button>

          {/* Botão SOS */}
          <button
            onClick={() => setShowSOS(true)}
            className="bg-red-600 text-white p-3 rounded-xl shadow-lg hover:bg-red-700 animate-pulse"
            title="SOS / Emergência"
          >
            <Siren size={20} />
          </button>

          {/* Botão Heatmap */}
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`p-3 rounded-xl shadow-lg transition-colors ${
              showHeatmap
                ? "bg-purple-600 text-white"
                : "bg-white text-gray-700 hover:bg-gray-50"
            }`}
            title="Mapa de Densidade"
          >
            <Activity size={20} />
          </button>

          <button
            onClick={() => {
              setView("auth");
              setCurrentUser(null);
            }}
            className="bg-gray-100 text-gray-600 p-3 rounded-xl shadow-lg hover:bg-gray-200"
            title="Sair"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>

      {isAddingMode && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[400] bg-blue-600 text-white px-8 py-4 rounded-full shadow-2xl font-bold text-lg animate-pulse pointer-events-none">
          Toque no mapa para adicionar
        </div>
      )}

      <div className="absolute bottom-8 right-6 z-[500] flex flex-col gap-3">
        {!isAddingMode && (
          <button
            onClick={() => setIsAddingMode(true)}
            className="h-16 w-16 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-105"
            title="Adicionar Ajuda"
          >
            <Plus size={32} />
          </button>
        )}
        {isAddingMode && (
          <button
            onClick={() => setIsAddingMode(false)}
            className="h-14 w-14 bg-gray-500 hover:bg-gray-600 text-white rounded-full shadow-xl flex items-center justify-center"
            title="Cancelar"
          >
            <X size={24} />
          </button>
        )}
      </div>

      {modalLocation && (
        <AddMarkerModal
          location={modalLocation}
          onClose={() => setModalLocation(null)}
          onSave={handleAddMarker}
        />
      )}

      {showSOS && (
        <SOSMenu onClose={() => setShowSOS(false)} center={mapCenter} />
      )}

      {showNearby && (
        <NearbyPanel
          onClose={() => setShowNearby(false)}
          markers={visibleMarkers}
          onNavigate={navigateToMarker}
          onShare={handleShare}
        />
      )}
    </div>
  );
}

const MapEvents = ({ isAdding, onLocationSelect, setCenter }) => {
  const map = useMap();

  // Atualiza centro do mapa quando move
  useMapEvents({
    click(e) {
      if (isAdding) onLocationSelect(e.latlng);
    },
    moveend() {
      setCenter(map.getCenter());
    },
  });

  // Inicializa centro
  useEffect(() => {
    setCenter(map.getCenter());
  }, [map, setCenter]);

  return null;
};

const haversineKm = (a, b) => {
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s1 = Math.sin(dLat / 2);
  const s2 = Math.sin(dLng / 2);
  const aa =
    s1 * s1 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * s2 * s2;
  return 2 * R * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa));
};

const NearbyPanel = ({ onClose, markers, onNavigate, onShare }) => {
  const [loading, setLoading] = useState(true);
  const [pos, setPos] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocalização não suportada neste dispositivo.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPos({ lat: p.coords.latitude, lng: p.coords.longitude });
        setLoading(false);
      },
      () => {
        setError("Não foi possível obter sua localização.");
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  const nearby = useMemo(() => {
    if (!pos) return [];
    return markers
      .map((m) => ({
        ...m,
        distanceKm: haversineKm(pos, { lat: m.lat, lng: m.lng }),
      }))
      .filter((m) => m.distanceKm <= 5)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 30);
  }, [markers, pos]);

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[1000] p-4 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="bg-gray-900 p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Bell size={26} />
            <h2 className="text-xl font-bold">Perto de Mim</h2>
          </div>
          <button
            onClick={onClose}
            className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition-colors"
          >
            <X size={22} />
          </button>
        </div>

        <div className="p-6">
          {loading && (
            <p className="text-gray-500">Buscando sua localização...</p>
          )}
          {!loading && error && (
            <p className="text-red-600 font-bold">{error}</p>
          )}

          {!loading && !error && (
            <>
              <p className="text-sm text-gray-600 mb-4">
                Mostrando até 30 pontos num raio de 5km.
              </p>
              {nearby.length === 0 ? (
                <p className="text-gray-500">
                  Nenhum ponto próximo encontrado agora.
                </p>
              ) : (
                <div className="space-y-3">
                  {nearby.map((m) => (
                    <div
                      key={m.id}
                      className="border rounded-2xl p-4 bg-gray-50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-bold text-gray-800 flex items-center gap-2">
                            {m.type === "donation" ? (
                              <Gift size={16} className="text-emerald-700" />
                            ) : m.type === "support" ? (
                              <Building2
                                size={16}
                                className="text-indigo-700"
                              />
                            ) : m.type === "pet" ? (
                              <Dog size={16} className="text-orange-600" />
                            ) : (
                              <User size={16} className="text-blue-700" />
                            )}
                            <span>{m.name}</span>
                          </div>
                          <div className="text-xs text-gray-500">
                            {m.distanceKm.toFixed(2)} km • {m.createdBy}
                          </div>
                          {m.tags?.length ? (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {m.tags.slice(0, 6).map((t) => (
                                <span
                                  key={t}
                                  className="text-[10px] bg-white text-gray-700 border px-2 py-0.5 rounded-full"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          ) : null}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => onNavigate(m)}
                            className="bg-blue-600 text-white p-2 rounded-xl"
                            title="Ir até"
                          >
                            <Navigation2 size={18} />
                          </button>
                          <button
                            onClick={() => onShare(m)}
                            className="bg-green-600 text-white p-2 rounded-xl"
                            title="Compartilhar"
                          >
                            <Share2 size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
