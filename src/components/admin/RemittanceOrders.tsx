import React, { useState, useEffect } from 'react';
import { Package, Eye, Trash2, Search, Filter, Calendar, ArrowUpDown } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface RemittanceOrder {
  id_pedido: number;
  oferta: string;
  moneda_pago: string;
  created_at: string;
  fullname_remitente: string;
  correo_remitente: string;
  numero_remitente: number;
  pais_remitente: string;
  fullname_receptor: string;
  carnet_receptor: number;
  contacto_receptor: number;
  provincia: string;
  municipio: string;
  direccion: string;
  detalles: string;
  metodo_cobro: string;
  monedas_cobro: string;
  importe: number;
  importe_cobrar: number;
  tarjeta: number | null;
  link: string;
  estado: string;
}

type SortField = 'created_at' | 'fullname_remitente' | 'fullname_receptor' | 'oferta' | 'importe' | 'estado';
type SortOrder = 'asc' | 'desc';

const RemittanceOrders: React.FC = () => {
  const [orders, setOrders] = useState<RemittanceOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [selectedOrder, setSelectedOrder] = useState<RemittanceOrder | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('pedido_remesas')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error loading orders:', error);
      alert('Error al cargar los pedidos');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Está seguro de eliminar este pedido?')) return;

    try {
      const { error } = await supabase
        .from('pedido_remesas')
        .delete()
        .eq('id_pedido', id);

      if (error) throw error;
      loadOrders();
      alert('Pedido eliminado correctamente');
    } catch (error) {
      console.error('Error deleting order:', error);
      alert('Error al eliminar el pedido');
    }
  };

  const handleStatusChange = async (id: number, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('pedido_remesas')
        .update({ estado: newStatus })
        .eq('id_pedido', id);

      if (error) throw error;
      loadOrders();
      if (selectedOrder && selectedOrder.id_pedido === id) {
        setSelectedOrder({ ...selectedOrder, estado: newStatus });
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Error al actualizar el estado');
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

  const filteredAndSortedOrders = orders
    .filter(order => {
      const matchesSearch =
        order.fullname_remitente.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.fullname_receptor.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.correo_remitente.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'todos' || order.estado === statusFilter;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      let compareValue = 0;

      switch (sortField) {
        case 'created_at':
          compareValue = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          break;
        case 'fullname_remitente':
          compareValue = a.fullname_remitente.localeCompare(b.fullname_remitente);
          break;
        case 'fullname_receptor':
          compareValue = a.fullname_receptor.localeCompare(b.fullname_receptor);
          break;
        case 'oferta':
          compareValue = a.oferta - b.oferta;
          break;
        case 'importe':
          compareValue = a.importe - b.importe;
          break;
        case 'estado':
          compareValue = a.estado.localeCompare(b.estado);
          break;
      }

      return sortOrder === 'asc' ? compareValue : -compareValue;
    });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pendiente':
        return 'bg-yellow-100 text-yellow-800';
      case 'en_proceso':
        return 'bg-blue-100 text-blue-800';
      case 'completado':
        return 'bg-green-100 text-green-800';
      case 'cancelado':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pendiente':
        return 'Pendiente';
      case 'en_proceso':
        return 'En Proceso';
      case 'completado':
        return 'Completado';
      case 'cancelado':
        return 'Cancelado';
      default:
        return status;
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <Package className="w-6 h-6 text-[#00B871] mr-2" />
          <h2 className="text-xl font-semibold text-gray-900">Pedidos de Remesas</h2>
        </div>
      </div>

      {/* Search and Filter Bar - Above Table */}
      <div className="bg-white rounded-lg shadow p-4 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar por nombre o email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
            >
              <option value="todos">Todos los estados</option>
              <option value="pendiente">Pendiente</option>
              <option value="en_proceso">En Proceso</option>
              <option value="completado">Completado</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00B871] mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando pedidos...</p>
          </div>
        ) : (
          <>
            {filteredAndSortedOrders.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No se encontraron pedidos
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        onClick={() => handleSort('created_at')}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      >
                        <div className="flex items-center">
                          Fecha
                          <ArrowUpDown className="ml-1 w-4 h-4" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort('fullname_remitente')}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      >
                        <div className="flex items-center">
                          Remitente
                          <ArrowUpDown className="ml-1 w-4 h-4" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort('fullname_receptor')}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      >
                        <div className="flex items-center">
                          Receptor
                          <ArrowUpDown className="ml-1 w-4 h-4" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort('oferta')}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      >
                        <div className="flex items-center">
                          Oferta
                          <ArrowUpDown className="ml-1 w-4 h-4" />
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Moneda Pago
                      </th>
                      <th
                        onClick={() => handleSort('importe')}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      >
                        <div className="flex items-center">
                          Importe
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
                    {filteredAndSortedOrders.map((order) => (
                  <tr key={order.id_pedido} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div>{order.fullname_remitente}</div>
                      <div className="text-gray-500 text-xs">{order.correo_remitente}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div>{order.fullname_receptor}</div>
                      <div className="text-gray-500 text-xs">{order.municipio}, {order.provincia}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.oferta}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.moneda_pago}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div>${order.importe}</div>
                      <div className="text-gray-500 text-xs">{order.monedas_cobro}: {order.importe_cobrar}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={order.estado}
                        onChange={(e) => handleStatusChange(order.id_pedido, e.target.value)}
                        className={`text-xs px-2 py-1 rounded-full font-semibold ${getStatusColor(order.estado)}`}
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="en_proceso">En Proceso</option>
                        <option value="completado">Completado</option>
                        <option value="cancelado">Cancelado</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowModal(true);
                        }}
                        className="text-[#00B871] hover:text-green-700 mr-3"
                        title="Ver detalles"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(order.id_pedido)}
                        className="text-red-600 hover:text-red-900"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {/* Detail Modal */}
      {showModal && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">Detalles del Pedido #{selectedOrder.id_pedido}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Creado: {new Date(selectedOrder.created_at).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <span className="text-2xl">&times;</span>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Sender Information */}
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Información del Remitente</h4>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Nombre completo</p>
                    <p className="font-medium">{selectedOrder.fullname_remitente}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">País</p>
                    <p className="font-medium">{selectedOrder.pais_remitente}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-medium">{selectedOrder.correo_remitente}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Teléfono</p>
                    <p className="font-medium">{selectedOrder.numero_remitente}</p>
                  </div>
                </div>
              </div>

              {/* Receiver Information */}
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Información del Receptor</h4>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Nombre completo</p>
                    <p className="font-medium">{selectedOrder.fullname_receptor}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Carnet de identidad</p>
                    <p className="font-medium">{selectedOrder.carnet_receptor}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Teléfono</p>
                    <p className="font-medium">{selectedOrder.contacto_receptor}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Provincia</p>
                    <p className="font-medium">{selectedOrder.provincia}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Municipio</p>
                    <p className="font-medium">{selectedOrder.municipio}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-gray-600">Dirección</p>
                    <p className="font-medium">{selectedOrder.direccion}</p>
                  </div>
                  {selectedOrder.detalles && (
                    <div className="col-span-2">
                      <p className="text-sm text-gray-600">Detalles adicionales</p>
                      <p className="font-medium">{selectedOrder.detalles}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Information */}
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Información de Pago</h4>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Oferta seleccionada</p>
                    <p className="font-medium">{selectedOrder.oferta}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Moneda de pago</p>
                    <p className="font-medium">{selectedOrder.moneda_pago}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Importe a enviar</p>
                    <p className="font-medium text-[#00B871]">${selectedOrder.importe}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Método de cobro</p>
                    <p className="font-medium capitalize">{selectedOrder.metodo_cobro}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Importe a cobrar</p>
                    <p className="font-medium text-[#00B871]">{selectedOrder.monedas_cobro}: {selectedOrder.importe_cobrar}</p>
                  </div>
                  {selectedOrder.tarjeta && (
                    <div className="col-span-2">
                      <p className="text-sm text-gray-600">Número de tarjeta</p>
                      <p className="font-medium">{selectedOrder.tarjeta}</p>
                    </div>
                  )}
                  {selectedOrder.link && (
                    <div className="col-span-2">
                      <p className="text-sm text-gray-600">Link de seguimiento</p>
                      <a
                        href={selectedOrder.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[#00B871] hover:underline break-all"
                      >
                        {selectedOrder.link}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Status */}
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Estado del Pedido</h4>
                <select
                  value={selectedOrder.estado}
                  onChange={(e) => handleStatusChange(selectedOrder.id_pedido, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                >
                  <option value="pendiente">Pendiente</option>
                  <option value="en_proceso">En Proceso</option>
                  <option value="completado">Completado</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RemittanceOrders;
