import React, { useState, useEffect } from 'react';
import { DollarSign, Plus, Edit2, Trash2, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface ExchangeRate {
  id_tasa: number;
  moneda_nombre: string;
  metodo: string;
  tipo_calculo: string;
  calculo: string;
  valor_de_compra_unitario: number;
  porciento_comision: number;
  ganancia_unitaria: number;
  oferta_de_cambio: number;
  created_at: string;
}

const ExchangeRates: React.FC = () => {
  const [rates, setRates] = useState<ExchangeRate[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingRate, setEditingRate] = useState<ExchangeRate | null>(null);
  const [formData, setFormData] = useState<Partial<ExchangeRate>>({
    moneda_nombre: '',
    metodo: '',
    tipo_calculo: 'simple',
    calculo: '',
    porciento_comision: 0,
    oferta_de_cambio: 0
  });

  useEffect(() => {
    loadRates();
  }, []);

  const loadRates = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('tasas_de_cambio')
        .select('*')
        .order('moneda_nombre');

      if (error) throw error;
      setRates(data || []);
    } catch (error) {
      console.error('Error loading exchange rates:', error);
      alert('Error al cargar las tasas de cambio');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.moneda_nombre || !formData.metodo) {
      alert('Por favor complete todos los campos requeridos');
      return;
    }

    setLoading(true);
    try {
      if (editingRate) {
        const { error } = await supabase
          .from('tasas_de_cambio')
          .update(formData)
          .eq('id_tasa', editingRate.id_tasa);

        if (error) throw error;
        alert('Tasa de cambio actualizada correctamente');
      } else {
        const { error } = await supabase
          .from('tasas_de_cambio')
          .insert([formData]);

        if (error) throw error;
        alert('Tasa de cambio creada correctamente');
      }

      setShowModal(false);
      setEditingRate(null);
      setFormData({
        moneda_nombre: '',
        metodo: '',
        tipo_calculo: 'simple',
        calculo: '',
        porciento_comision: 0,
        oferta_de_cambio: 0
      });
      loadRates();
    } catch (error) {
      console.error('Error saving exchange rate:', error);
      alert('Error al guardar la tasa de cambio');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Está seguro de eliminar esta tasa de cambio?')) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('tasas_de_cambio')
        .delete()
        .eq('id_tasa', id);

      if (error) throw error;
      alert('Tasa de cambio eliminada correctamente');
      loadRates();
    } catch (error) {
      console.error('Error deleting exchange rate:', error);
      alert('Error al eliminar la tasa de cambio');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (rate: ExchangeRate) => {
    setEditingRate(rate);
    setFormData({
      moneda_nombre: rate.moneda_nombre,
      metodo: rate.metodo,
      tipo_calculo: rate.tipo_calculo,
      calculo: rate.calculo,
      porciento_comision: rate.porciento_comision,
      oferta_de_cambio: rate.oferta_de_cambio
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingRate(null);
    setFormData({
      moneda_nombre: '',
      metodo: '',
      tipo_calculo: 'simple',
      calculo: '',
      porciento_comision: 0,
      oferta_de_cambio: 0
    });
    setShowModal(true);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <DollarSign className="w-6 h-6 text-[#00B871] mr-2" />
          <h2 className="text-xl font-semibold text-gray-900">Tasas de Cambio</h2>
        </div>
        <button
          onClick={handleAdd}
          className="bg-[#00B871] text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Agregar Tasa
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Moneda
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Método
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tipo Cálculo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cálculo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Comisión (%)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Oferta
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {rates.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                      No hay tasas de cambio registradas
                    </td>
                  </tr>
                ) : (
                  rates.map((rate) => (
                    <tr key={rate.id_tasa}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {rate.moneda_nombre}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {rate.metodo}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {rate.tipo_calculo}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {rate.calculo || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {rate.porciento_comision?.toFixed(2)}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {rate.oferta_de_cambio?.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleEdit(rate)}
                          className="text-[#00B871] hover:text-green-700 mr-3"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(rate.id_tasa)}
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
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">
              {editingRate ? 'Editar Tasa de Cambio' : 'Nueva Tasa de Cambio'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Moneda *
                </label>
                <input
                  type="text"
                  value={formData.moneda_nombre || ''}
                  onChange={(e) => setFormData({ ...formData, moneda_nombre: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                  placeholder="USD, EUR, MLC, etc."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Método *
                </label>
                <input
                  type="text"
                  value={formData.metodo || ''}
                  onChange={(e) => setFormData({ ...formData, metodo: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                  placeholder="Ej: Zelle, PayPal"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Cálculo
                </label>
                <select
                  value={formData.tipo_calculo || 'simple'}
                  onChange={(e) => setFormData({ ...formData, tipo_calculo: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                >
                  <option value="simple">Simple</option>
                  <option value="condicion">Condición</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cálculo
                </label>
                <input
                  type="text"
                  value={formData.calculo || ''}
                  onChange={(e) => setFormData({ ...formData, calculo: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                  placeholder="Fórmula o descripción"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Porcentaje de Comisión (%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.porciento_comision || 0}
                  onChange={(e) => setFormData({ ...formData, porciento_comision: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Oferta de Cambio
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.oferta_de_cambio || 0}
                  onChange={(e) => setFormData({ ...formData, oferta_de_cambio: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingRate(null);
                }}
                className="px-4 py-2 text-gray-700 hover:text-gray-900 border border-gray-300 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                disabled={loading || !formData.moneda_nombre || !formData.metodo}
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

export default ExchangeRates;
