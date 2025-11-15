import React, { useState, useEffect } from 'react';
import { Mail, Plus, Edit2, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { countries } from '../../lib/countries';

interface ContactGeneral {
  id: number;
  nombre: string;
  valor: string;
}

interface ContactCountry {
  id: number;
  pais: string;
  nombre: string;
  valor: string;
}

interface SocialMediaGeneral {
  id: number;
  nombre: string;
  link: string;
}

interface SocialMediaCountry {
  id: number;
  Pais: string;
  nombre: string;
  link: string;
}

const ContactSettings: React.FC = () => {
  const [activeTab, setActiveTab] = useState(1);
  const [contactGeneral, setContactGeneral] = useState<ContactGeneral[]>([]);
  const [contactCountry, setContactCountry] = useState<ContactCountry[]>([]);
  const [socialGeneral, setSocialGeneral] = useState<SocialMediaGeneral[]>([]);
  const [socialCountry, setSocialCountry] = useState<SocialMediaCountry[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 1) {
        const { data } = await supabase
          .from('site_settings_general')
          .select('*')
          .order('nombre');
        setContactGeneral(data || []);
      } else if (activeTab === 2) {
        const { data } = await supabase
          .from('site_settings_country')
          .select('*')
          .order('pais');
        setContactCountry(data || []);
      } else if (activeTab === 3) {
        const { data } = await supabase
          .from('redes_sociales_generales')
          .select('*')
          .order('nombre');
        setSocialGeneral(data || []);
      } else if (activeTab === 4) {
        const { data } = await supabase
          .from('redes_sociales_pais')
          .select('*')
          .order('Pais');
        setSocialCountry(data || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveGeneral = async (tableName: string, data: any[]) => {
    setLoading(true);
    try {
      for (const item of data) {
        const fieldName = tableName === 'redes_sociales_generales' ? 'link' : 'valor';
        const updateData = { [fieldName]: item.link || item.valor };
        await supabase
          .from(tableName)
          .update(updateData)
          .eq('id', item.id);
      }
      alert('Configuración guardada correctamente');
    } catch (error) {
      console.error('Error saving:', error);
      alert('Error al guardar la configuración');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (tableName: string, id: number) => {
    if (!window.confirm('¿Está seguro de eliminar este registro?')) return;

    setLoading(true);
    try {
      await supabase.from(tableName).delete().eq('id', id);
      alert('Registro eliminado correctamente');
      loadData();
    } catch (error) {
      console.error('Error deleting:', error);
      alert('Error al eliminar el registro');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveItem = async () => {
    setLoading(true);
    try {
      const tableName = activeTab === 2 ? 'site_settings_country' : 'redes_sociales_pais';

      if (editingItem) {
        const { error } = await supabase
          .from(tableName)
          .update(formData)
          .eq('id', editingItem.id);

        if (error) {
          console.error('Error updating:', error);
          alert('Error al actualizar: ' + error.message);
          return;
        }
      } else {
        const { error } = await supabase.from(tableName).insert([formData]);

        if (error) {
          console.error('Error inserting:', error);
          alert('Error al crear: ' + error.message);
          return;
        }
      }

      alert('Registro guardado correctamente');
      setShowModal(false);
      setEditingItem(null);
      setFormData({});
      loadData();
    } catch (error) {
      console.error('Error saving item:', error);
      alert('Error al guardar el registro');
    } finally {
      setLoading(false);
    }
  };

  const renderContactGeneral = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Información General de Contacto</h3>
      <div className="space-y-4">
        {contactGeneral.map((item) => (
          <div key={item.id}>
            <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">
              {item.nombre}
            </label>
            <input
              type="text"
              value={item.valor || ''}
              onChange={(e) => {
                const updated = contactGeneral.map(i =>
                  i.id === item.id ? { ...i, valor: e.target.value } : i
                );
                setContactGeneral(updated);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
            />
          </div>
        ))}
      </div>
      <button
        onClick={() => handleSaveGeneral('site_settings_general', contactGeneral)}
        disabled={loading}
        className="bg-[#00B871] text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
      >
        {loading ? 'Guardando...' : 'Guardar Cambios'}
      </button>
    </div>
  );

  const renderContactCountry = () => (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Configuración por País</h3>
        <button
          onClick={() => {
            setEditingItem(null);
            setFormData({ pais: '', nombre: '', valor: '' });
            setShowModal(true);
          }}
          className="bg-[#00B871] text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Agregar Registro
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">País</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Campo</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {contactCountry.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-4 text-center text-gray-500">
                  No hay registros
                </td>
              </tr>
            ) : (
              contactCountry.map((item) => (
                <tr key={item.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.pais}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">{item.nombre}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{item.valor}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => {
                        setEditingItem(item);
                        setFormData({ pais: item.pais, nombre: item.nombre, valor: item.valor });
                        setShowModal(true);
                      }}
                      className="text-[#00B871] hover:text-green-700 mr-3"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete('site_settings_country', item.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderSocialGeneral = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Redes Sociales Generales</h3>
      <div className="space-y-4">
        {socialGeneral.map((item) => (
          <div key={item.id}>
            <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">
              {item.nombre}
            </label>
            <input
              type="text"
              value={item.link || ''}
              onChange={(e) => {
                const updated = socialGeneral.map(i =>
                  i.id === item.id ? { ...i, link: e.target.value } : i
                );
                setSocialGeneral(updated);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
              placeholder={`URL de ${item.nombre}`}
            />
          </div>
        ))}
      </div>
      <button
        onClick={() => handleSaveGeneral('redes_sociales_generales', socialGeneral)}
        disabled={loading}
        className="bg-[#00B871] text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
      >
        {loading ? 'Guardando...' : 'Guardar Cambios'}
      </button>
    </div>
  );

  const renderSocialCountry = () => (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Redes Sociales por País</h3>
        <button
          onClick={() => {
            setEditingItem(null);
            setFormData({ Pais: '', nombre: '', link: '' });
            setShowModal(true);
          }}
          className="bg-[#00B871] text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Agregar Registro
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">País</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Red Social</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">URL</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {socialCountry.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-4 text-center text-gray-500">
                  No hay registros
                </td>
              </tr>
            ) : (
              socialCountry.map((item) => (
                <tr key={item.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.Pais}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">{item.nombre}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{item.link}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => {
                        setEditingItem(item);
                        setFormData({ Pais: item.Pais, nombre: item.nombre, link: item.link });
                        setShowModal(true);
                      }}
                      className="text-[#00B871] hover:text-green-700 mr-3"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete('redes_sociales_pais', item.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <Mail className="w-6 h-6 text-[#00B871] mr-2" />
          <h2 className="text-xl font-semibold text-gray-900">Configuración de Contacto y Redes</h2>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {[
              { id: 1, label: 'Contacto General' },
              { id: 2, label: 'Contacto por País' },
              { id: 3, label: 'Redes Sociales' },
              { id: 4, label: 'Redes por País' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 text-sm font-medium ${
                  activeTab === tab.id
                    ? 'border-b-2 border-[#00B871] text-[#00B871]'
                    : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {loading && <div>Cargando...</div>}
          {!loading && activeTab === 1 && renderContactGeneral()}
          {!loading && activeTab === 2 && renderContactCountry()}
          {!loading && activeTab === 3 && renderSocialGeneral()}
          {!loading && activeTab === 4 && renderSocialCountry()}
        </div>
      </div>

      {showModal && (activeTab === 2 || activeTab === 4) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">
              {editingItem ? 'Editar Registro' : 'Nuevo Registro'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">País</label>
                <select
                  value={formData.pais || formData.Pais || ''}
                  onChange={(e) => setFormData({ ...formData, [activeTab === 2 ? 'pais' : 'Pais']: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                >
                  <option value="">Seleccionar país</option>
                  {countries.map(country => (
                    <option key={country.name} value={country.name}>{country.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {activeTab === 2 ? 'Campo' : 'Red Social'}
                </label>
                <select
                  value={formData.nombre || ''}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                >
                  <option value="">Seleccionar</option>
                  {activeTab === 2 ? (
                    <>
                      <option value="telefono">Teléfono</option>
                      <option value="email">Email</option>
                      <option value="direccion">Dirección</option>
                      <option value="horario">Horario</option>
                    </>
                  ) : (
                    <>
                      <option value="whatsapp">WhatsApp</option>
                      <option value="facebook">Facebook</option>
                      <option value="instagram">Instagram</option>
                      <option value="x">X (Twitter)</option>
                      <option value="telegram">Telegram</option>
                      <option value="tiktok">TikTok</option>
                      <option value="youtube">YouTube</option>
                      <option value="whatsapp_group">Grupo WhatsApp</option>
                    </>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Valor</label>
                <input
                  type="text"
                  value={formData.valor || formData.link || ''}
                  onChange={(e) => setFormData({ ...formData, [activeTab === 2 ? 'valor' : 'link']: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                  placeholder={activeTab === 4 ? 'URL completa' : 'Valor del campo'}
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingItem(null);
                  setFormData({});
                }}
                className="px-4 py-2 text-gray-700 hover:text-gray-900"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveItem}
                disabled={loading || !(formData.pais || formData.Pais) || !formData.nombre || !(formData.valor || formData.link)}
                className="bg-[#00B871] text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactSettings;
