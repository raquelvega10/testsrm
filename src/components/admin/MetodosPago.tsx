import React, { useState, useEffect } from 'react';
import { CreditCard, Plus, Edit2, Trash2, Save, ArrowUpDown } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface MetodoPago {
  id_metodo: number;
  nombre: string;
  estado: string;
  tipo_metodos_pago: string;
  created_at: string;
}

type SortField = 'nombre' | 'estado';
type SortOrder = 'asc' | 'desc';

const MetodosPago: React.FC = () => {
  const [metodos, setMetodos] = useState<MetodoPago[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingMetodo, setEditingMetodo] = useState<MetodoPago | null>(null);
  const [sortField, setSortField] = useState<SortField>('nombre');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [formData, setFormData] = useState<Partial<MetodoPago>>({
    nombre: '',
    estado: 'activo',
    tipo_metodos_pago: ''
  });

  useEffect(() => {
    loadMetodos();
  }, []);

  const loadMetodos = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('metodos_pago')
        .select('id_metodo, nombre, estado, tipo_metodos_pago, created_at')
        .order('nombre');

      if (error) throw error;
      setMetodos(data || []);
    } catch (error) {
      console.error('Error loading metodos:', error);
      alert('Error al cargar los métodos de pago');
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

  const sortedMetodos = [...metodos].sort((a, b) => {
    let compareValue = 0;

    switch (sortField) {
      case 'nombre':
        compareValue = a.nombre.localeCompare(b.nombre);
        break;
      case 'estado':
        compareValue = a.estado.localeCompare(b.estado);
        break;
    }

    return sortOrder === 'asc' ? compareValue : -compareValue;
  });

  const handleSave = async () => {
    if (!formData.nombre) {
      alert('Por favor complete el nombre del método de pago');
      return;
    }

    setLoading(true);
    try {
      if (editingMetodo) {
        const { error } = await supabase
          .from('metodos_pago')
          .update(formData)
          .eq('id_metodo', editingMetodo.id_metodo);

        if (error) throw error;
        alert('Método de pago actualizado correctamente');
      } else {
        const { error } = await supabase
          .from('metodos_pago')
          .insert([formData]);

        if (error) throw error;
        alert('Método de pago creado correctamente');
      }

      setShowModal(false);
      setEditingMetodo(null);
      setFormData({
        nombre: '',
        estado: 'activo',
        tipo_metodos_pago: ''
      });
      loadMetodos();
    } catch (error) {
      console.error('Error saving metodo:', error);
      alert('Error al guardar el método de pago');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Está seguro de eliminar este método de pago?')) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('metodos_pago')
        .delete()
        .eq('id_metodo', id);

      if (error) throw error;
      alert('Método de pago eliminado correctamente');
      loadMetodos();
    } catch (error) {
      console.error('Error deleting metodo:', error);
      alert('Error al eliminar el método de pago');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (metodo: MetodoPago) => {
    setEditingMetodo(metodo);
    setFormData({
      nombre: metodo.nombre,
      estado: metodo.estado,
      tipo_metodos_pago: metodo.tipo_metodos_pago
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingMetodo(null);
    setFormData({
      nombre: '',
      estado: 'activo',
      tipo_metodos_pago: ''
    });
    setShowModal(true);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <CreditCard className="w-6 h-6 text-[#00B871] mr-2" />
          <h2 className="text-xl font-semibold text-gray-900">Métodos de Pago</h2>
        </div>
        <button
          onClick={handleAdd}
          className="bg-[#00B871] text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Agregar Método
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
                    onClick={() => handleSort('nombre')}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  >
                    <div className="flex items-center">
                      Nombre
                      <ArrowUpDown className="ml-1 w-4 h-4" />
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort('estado')}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  >
                    <div className="flex items-center">
                      Estado
                      <ArrowUpDown className="ml-1 w-4 h-4" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedMetodos.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-4 text-center text-gray-500">
                      No hay métodos de pago registrados
                    </td>
                  </tr>
                ) : (
                  sortedMetodos.map((metodo) => (
                    <tr key={metodo.id_metodo}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {metodo.nombre}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          metodo.estado === 'activo' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {metodo.estado === 'activo' ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleEdit(metodo)}
                          className="text-[#00B871] hover:text-green-700 mr-3"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(metodo.id_metodo)}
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
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">
              {editingMetodo ? 'Editar Método de Pago' : 'Nuevo Método de Pago'}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre *
                </label>
                <input
                  type="text"
                  value={formData.nombre || ''}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                  placeholder="Ej: Zelle, PayPal, Tarjeta"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estado
                </label>
                <select
                  value={formData.estado || 'activo'}
                  onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                >
                  <option value="activo">Activo</option>
                  <option value="inactivo">Inactivo</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Método
                </label>
                <input
                  type="text"
                  value={formData.tipo_metodos_pago || ''}
                  onChange={(e) => setFormData({ ...formData, tipo_metodos_pago: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                  placeholder="Ej: Digital, Transferencia"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingMetodo(null);
                }}
                className="px-4 py-2 text-gray-700 hover:text-gray-900 border border-gray-300 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                disabled={loading || !formData.nombre}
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

export default MetodosPago;
