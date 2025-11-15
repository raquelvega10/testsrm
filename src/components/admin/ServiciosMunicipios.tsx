import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Edit2, Trash2, Save, ArrowUpDown } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface ServicioMunicipio {
  id_servicio: number;
  municipio: string;
  efectivo: boolean;
  transferencia: boolean;
  created_at: string;
}

type SortField = 'municipio' | 'efectivo' | 'transferencia';
type SortOrder = 'asc' | 'desc';

const ServiciosMunicipios: React.FC = () => {
  const [servicios, setServicios] = useState<ServicioMunicipio[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingServicio, setEditingServicio] = useState<ServicioMunicipio | null>(null);
  const [sortField, setSortField] = useState<SortField>('municipio');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [formData, setFormData] = useState<Partial<ServicioMunicipio>>({
    municipio: '',
    efectivo: false,
    transferencia: false
  });

  useEffect(() => {
    loadServicios();
  }, []);

  const loadServicios = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('servicios_municipios')
        .select('*')
        .order('municipio');

      if (error) throw error;
      setServicios(data || []);
    } catch (error) {
      console.error('Error loading servicios:', error);
      alert('Error al cargar los servicios');
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedServicios = [...servicios].sort((a, b) => {
    let compareValue = 0;

    switch (sortField) {
      case 'municipio':
        compareValue = a.municipio.localeCompare(b.municipio);
        break;
      case 'efectivo':
        compareValue = (a.efectivo === b.efectivo) ? 0 : a.efectivo ? 1 : -1;
        break;
      case 'transferencia':
        compareValue = (a.transferencia === b.transferencia) ? 0 : a.transferencia ? 1 : -1;
        break;
    }

    return sortOrder === 'asc' ? compareValue : -compareValue;
  });

  const handleSave = async () => {
    if (!formData.municipio) {
      alert('Por favor complete el nombre del municipio');
      return;
    }

    setLoading(true);
    try {
      if (editingServicio) {
        const { error } = await supabase
          .from('servicios_municipios')
          .update(formData)
          .eq('id_servicio', editingServicio.id_servicio);

        if (error) throw error;
        alert('Servicio actualizado correctamente');
      } else {
        const { error } = await supabase
          .from('servicios_municipios')
          .insert([formData]);

        if (error) throw error;
        alert('Servicio creado correctamente');
      }

      setShowModal(false);
      setEditingServicio(null);
      setFormData({
        municipio: '',
        efectivo: false,
        transferencia: false
      });
      loadServicios();
    } catch (error) {
      console.error('Error saving servicio:', error);
      alert('Error al guardar el servicio');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Está seguro de eliminar este servicio?')) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('servicios_municipios')
        .delete()
        .eq('id_servicio', id);

      if (error) throw error;
      alert('Servicio eliminado correctamente');
      loadServicios();
    } catch (error) {
      console.error('Error deleting servicio:', error);
      alert('Error al eliminar el servicio');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (servicio: ServicioMunicipio) => {
    setEditingServicio(servicio);
    setFormData({
      municipio: servicio.municipio,
      efectivo: servicio.efectivo,
      transferencia: servicio.transferencia
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingServicio(null);
    setFormData({
      municipio: '',
      efectivo: false,
      transferencia: false
    });
    setShowModal(true);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <MapPin className="w-6 h-6 text-[#00B871] mr-2" />
          <h2 className="text-xl font-semibold text-gray-900">Servicios Municipios</h2>
        </div>
        <button
          onClick={handleAdd}
          className="bg-[#00B871] text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Agregar Servicio
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading && !showModal ? (
          <div className="p-6 text-center">Cargando...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    onClick={() => handleSort('municipio')}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  >
                    <div className="flex items-center">
                      Municipio
                      <ArrowUpDown className="ml-1 w-4 h-4" />
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort('efectivo')}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  >
                    <div className="flex items-center">
                      Efectivo
                      <ArrowUpDown className="ml-1 w-4 h-4" />
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort('transferencia')}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  >
                    <div className="flex items-center">
                      Transferencia
                      <ArrowUpDown className="ml-1 w-4 h-4" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedServicios.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-4 text-center text-gray-500">
                      No hay servicios registrados
                    </td>
                  </tr>
                ) : (
                  sortedServicios.map((servicio) => (
                    <tr key={servicio.id_servicio}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {servicio.municipio}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          servicio.efectivo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {servicio.efectivo ? 'Sí' : 'No'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          servicio.transferencia ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {servicio.transferencia ? 'Sí' : 'No'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleEdit(servicio)}
                          className="text-[#00B871] hover:text-green-700 mr-3"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(servicio.id_servicio)}
                          className="text-red-600 hover:text-red-900"
                          title="Eliminar"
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
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6">
            <h3 className="text-lg font-semibold mb-4">
              {editingServicio ? 'Editar Servicio' : 'Nuevo Servicio'}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Municipio *
                </label>
                <input
                  type="text"
                  value={formData.municipio || ''}
                  onChange={(e) => setFormData({ ...formData, municipio: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                  placeholder="Nombre del municipio"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="efectivo"
                  checked={formData.efectivo || false}
                  onChange={(e) => setFormData({ ...formData, efectivo: e.target.checked })}
                  className="w-4 h-4 text-[#00B871] focus:ring-[#00B871] border-gray-300 rounded"
                />
                <label htmlFor="efectivo" className="ml-2 block text-sm text-gray-900">
                  Efectivo disponible
                </label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="transferencia"
                  checked={formData.transferencia || false}
                  onChange={(e) => setFormData({ ...formData, transferencia: e.target.checked })}
                  className="w-4 h-4 text-[#00B871] focus:ring-[#00B871] border-gray-300 rounded"
                />
                <label htmlFor="transferencia" className="ml-2 block text-sm text-gray-900">
                  Transferencia disponible
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingServicio(null);
                }}
                className="px-4 py-2 text-gray-700 hover:text-gray-900 border border-gray-300 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                disabled={loading || !formData.municipio}
                className="bg-[#00B871] text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center"
              >
                <Save className="w-4 h-4 mr-2" />
                {loading ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiciosMunicipios;
