import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LogOut, Users, Plus, Edit2, Trash2, Eye, EyeOff, Settings, UserCheck, Menu, X, Mail, FileText, Server, Activity, BarChart3, DollarSign, UserPlus, Send, ShoppingCart, Edit, MapPin, Globe, Percent, Calculator, Zap, HelpCircle, MessageSquare, ChevronDown, ChevronRight, User as UserIcon, Bell, Clock, CreditCard, HandHeart } from 'lucide-react';
import { getAllUsers, createUser, updateUser, deleteUser, User } from '../lib/auth';
import { getAllLeads, updateLeadStatus, Lead } from '../lib/leads';
import { getAllRemittanceOrders, updateRemittanceOrderStatus, updateRemittanceOrderPayment, RemittanceOrder } from '../lib/orders';
import { getAllPaymentMethods, PaymentMethod } from '../lib/payment-methods';
import { getRoleMenuByRole, RoleMenu, menuToRoleMenuField } from '../lib/role-menu';
import { getWebControl, getTypeStateControls, updateWebControl, WebControl, TypeStateControl } from '../lib/web-control';
import { getHorariosTrabajo, createHorarioTrabajo, updateHorarioTrabajo, deleteHorarioTrabajo, HorarioTrabajo } from '../lib/horarios';
import { getAllFAQs, createFAQ, updateFAQ, deleteFAQ, FAQ } from '../lib/faq';
import { getAllTestimonios, createTestimonio, updateTestimonio, deleteTestimonio, Testimonio } from '../lib/testimonios';
import { getSiteSettingsGeneral, updateSiteSettingsGeneral, getAllSiteSettingsCountry, createSiteSettingsCountry, updateSiteSettingsCountry, deleteSiteSettingsCountry, getRedesSociales, updateRedesSociales, SiteSettingsGeneral, SiteSettingsCountry, RedesSociales } from '../lib/site-settings';
import ContactSettings from '../components/admin/ContactSettings';
import ExchangeRates from '../components/admin/ExchangeRates';
import RemittanceOrders from '../components/admin/RemittanceOrders';
import ServiciosMunicipios from '../components/admin/ServiciosMunicipios';
import MetodosPago from '../components/admin/MetodosPago';

const AdminPanel: React.FC = () => {
  const { isAuthenticated, logout, user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('leads');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [rolePermissions, setRolePermissions] = useState<any[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [remittanceOrders, setRemittanceOrders] = useState<RemittanceOrder[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<RemittanceOrder | null>(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [activeOrderTab, setActiveOrderTab] = useState(1);
  const [roleMenu, setRoleMenu] = useState<RoleMenu | null>(null);
  const [loading, setLoading] = useState(true);

  const [webControl, setWebControl] = useState<WebControl | null>(null);
  const [typeStateControls, setTypeStateControls] = useState<TypeStateControl[]>([]);
  const [loadingWebControl, setLoadingWebControl] = useState(false);

  const [horarios, setHorarios] = useState<HorarioTrabajo[]>([]);
  const [showHorarioModal, setShowHorarioModal] = useState(false);
  const [editingHorario, setEditingHorario] = useState<HorarioTrabajo | null>(null);
  const [newHorario, setNewHorario] = useState<Partial<HorarioTrabajo>>({
    tipo_horario: '',
    desde: '',
    hasta: '',
    apertura: '',
    cierre: ''
  });

  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [showFAQModal, setShowFAQModal] = useState(false);
  const [editingFAQ, setEditingFAQ] = useState<FAQ | null>(null);
  const [newFAQ, setNewFAQ] = useState<Partial<FAQ>>({
    pregunta: '',
    respuesta: '',
    orden: 0,
    visible: true
  });

  const [testimonios, setTestimonios] = useState<Testimonio[]>([]);
  const [showTestimonioModal, setShowTestimonioModal] = useState(false);
  const [editingTestimonio, setEditingTestimonio] = useState<Testimonio | null>(null);
  const [newTestimonio, setNewTestimonio] = useState<Partial<Testimonio>>({
    nombre_cliente: '',
    pais: '',
    imagen: '',
    comentario: '',
    valoracion: 5,
    visible: true
  });

  const [activeContactTab, setActiveContactTab] = useState(1);
  const [siteSettingsGeneral, setSiteSettingsGeneral] = useState<SiteSettingsGeneral | null>(null);
  const [siteSettingsCountry, setSiteSettingsCountry] = useState<SiteSettingsCountry[]>([]);
  const [redesSociales, setRedesSociales] = useState<RedesSociales | null>(null);
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [editingCountry, setEditingCountry] = useState<SiteSettingsCountry | null>(null);
  const [newCountry, setNewCountry] = useState<Partial<SiteSettingsCountry>>({
    nombre_pais: '',
    email: '',
    phone: '',
    address: '',
    horario: ''
  });

  const [activeUsersOnly, setActiveUsersOnly] = useState<User[]>([]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newUser, setNewUser] = useState({
    email: '',
    fullname: '',
    password: '',
    role: 'user'
  });

  const [newRole, setNewRole] = useState({ name: '' });
  const [editingRole, setEditingRole] = useState<any>(null);
  const [showRoleModal, setShowRoleModal] = useState(false);

  const [newPermission, setNewPermission] = useState({
    role: '',
    administrar_usuarios: false,
    administrar_leads: false,
    Administrar_precios: false
  });
  const [editingPermission, setEditingPermission] = useState<any>(null);
  const [showPermissionModal, setShowPermissionModal] = useState(false);

  // Email settings state
  const [emailSettings, setEmailSettings] = useState({
    smtp_host: '',
    smtp_port: '587',
    smtp_user: '',
    smtp_password: '',
    from_email: '',
    from_name: 'RMoney'
  });
  const [emailSettingsLoading, setEmailSettingsLoading] = useState(false);

  // Logs state
  const [logs, setLogs] = useState<any[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const [orderModalTab, setOrderModalTab] = useState(1);

  const toggleMenu = (menuId: string) => {
    setExpandedMenus(prev => 
      prev.includes(menuId) 
        ? prev.filter(id => id !== menuId)
        : [...prev, menuId]
    );
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/administracion');
    } else {
      loadUsers();
      loadLeads();
      loadRoles();
      loadRolePermissions();
      loadEmailSettings();
      loadLogs();
      loadRemittanceOrders();
      loadPaymentMethods();
      loadRoleMenu();
      loadWebControl();
      loadHorarios();
      loadFAQs();
      loadTestimonios();
      loadSiteSettings();
      loadActiveUsers();
    }
  }, [isAuthenticated, navigate]);

  const loadUsers = async () => {
    setLoading(true);
    const fetchedUsers = await getAllUsers();
    setUsers(fetchedUsers);
    setLoading(false);
  };

  const loadLeads = async () => {
    const fetchedLeads = await getAllLeads();
    setLeads(fetchedLeads);
  };

  const loadRemittanceOrders = async () => {
    const orders = await getAllRemittanceOrders();
    setRemittanceOrders(orders);
  };

  const loadPaymentMethods = async () => {
    const methods = await getAllPaymentMethods();
    setPaymentMethods(methods);
  };

  const loadRoleMenu = async () => {
    if (currentUser?.role) {
      const menu = await getRoleMenuByRole(currentUser.role);
      setRoleMenu(menu);
    }
  };

  const loadRoles = async () => {
    const { getAllRoles } = await import('../lib/roles');
    const fetchedRoles = await getAllRoles();
    setRoles(fetchedRoles);
  };

  const loadRolePermissions = async () => {
    const { getAllRolePermissions } = await import('../lib/roles');
    const fetchedPermissions = await getAllRolePermissions();
    setRolePermissions(fetchedPermissions);
  };

  const loadEmailSettings = async () => {
    // Implementation for loading email settings
  };

  const loadLogs = async () => {
    // Implementation for loading logs
  };

  const loadWebControl = async () => {
    setLoadingWebControl(true);
    const control = await getWebControl();
    const types = await getTypeStateControls();
    setWebControl(control);
    setTypeStateControls(types);
    setLoadingWebControl(false);
  };

  const loadHorarios = async () => {
    const fetchedHorarios = await getHorariosTrabajo();
    setHorarios(fetchedHorarios);
  };

  const loadFAQs = async () => {
    const fetchedFAQs = await getAllFAQs();
    setFaqs(fetchedFAQs);
  };

  const loadTestimonios = async () => {
    const fetchedTestimonios = await getAllTestimonios();
    setTestimonios(fetchedTestimonios);
  };

  const loadSiteSettings = async () => {
    const general = await getSiteSettingsGeneral();
    const country = await getAllSiteSettingsCountry();
    const redes = await getRedesSociales();
    setSiteSettingsGeneral(general);
    setSiteSettingsCountry(country);
    setRedesSociales(redes);
  };

  const loadActiveUsers = async () => {
    const allUsers = await getAllUsers();
    const filteredUsers = allUsers.filter(user => user.role !== 'cliente');
    setActiveUsersOnly(filteredUsers);
  };

  const handleLogout = () => {
    logout();
    navigate('/administracion');
  };

  const handleAddUser = async () => {
    if (!newUser.email || !newUser.fullname || !newUser.password) {
      alert('Por favor completa todos los campos obligatorios');
      return;
    }

    const createdUser = await createUser(newUser);
    if (createdUser) {
      await loadUsers();
      setNewUser({ email: '', fullname: '', password: '', role: 'user' });
      setShowAddModal(false);
    } else {
      alert('Error al crear el usuario. Verifica que el email no esté en uso.');
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setNewUser({
      email: user.email,
      fullname: user.fullname,
      password: '',
      role: user.role
    });
    setShowAddModal(true);
  };

  const handleUpdateUser = async () => {
    if (!editingUser) return;

    const updateData: any = {
      email: newUser.email,
      fullname: newUser.fullname,
      role: newUser.role
    };

    // Only update password if it's provided
    if (newUser.password.trim()) {
      updateData.password = newUser.password;
    }

    const updatedUser = await updateUser(editingUser.id, updateData);
    if (updatedUser) {
      await loadUsers();
      setEditingUser(null);
      setNewUser({ email: '', fullname: '', password: '', role: 'user' });
      setShowAddModal(false);
    } else {
      alert('Error al actualizar el usuario');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
      const success = await deleteUser(id);
      if (success) {
        await loadUsers();
      } else {
        alert('Error al eliminar el usuario');
      }
    }
  };

  const handleSaveHorario = async () => {
    if (!newHorario.tipo_horario || !newHorario.desde) {
      alert('Por favor completa los campos requeridos (Tipo Horario y Desde)');
      return;
    }

    if (editingHorario) {
      const success = await updateHorarioTrabajo(editingHorario.id, {
        tipo_horario: newHorario.tipo_horario!,
        desde: newHorario.desde!,
        hasta: newHorario.hasta || null,
        apertura: newHorario.apertura || null,
        cierre: newHorario.cierre || null
      });

      if (success) {
        await loadHorarios();
        setShowHorarioModal(false);
        setEditingHorario(null);
        setNewHorario({
          tipo_horario: '',
          desde: '',
          hasta: '',
          apertura: '',
          cierre: ''
        });
        alert('Horario actualizado correctamente');
      } else {
        alert('Error al actualizar el horario');
      }
    } else {
      const created = await createHorarioTrabajo({
        tipo_horario: newHorario.tipo_horario!,
        desde: newHorario.desde!,
        hasta: newHorario.hasta || null,
        apertura: newHorario.apertura || null,
        cierre: newHorario.cierre || null
      });

      if (created) {
        await loadHorarios();
        setShowHorarioModal(false);
        setNewHorario({
          tipo_horario: '',
          desde: '',
          hasta: '',
          apertura: '',
          cierre: ''
        });
        alert('Horario creado correctamente');
      } else {
        alert('Error al crear el horario');
      }
    }
  };

  const handleSaveFAQ = async () => {
    if (!newFAQ.pregunta || !newFAQ.respuesta) {
      alert('Por favor completa los campos requeridos');
      return;
    }

    if (editingFAQ) {
      const success = await updateFAQ(editingFAQ.id, newFAQ);
      if (success) {
        await loadFAQs();
        setShowFAQModal(false);
        setEditingFAQ(null);
        setNewFAQ({ pregunta: '', respuesta: '', orden: 0, visible: true });
        alert('FAQ actualizada correctamente');
      } else {
        alert('Error al actualizar la FAQ');
      }
    } else {
      const created = await createFAQ({
        pregunta: newFAQ.pregunta!,
        respuesta: newFAQ.respuesta!,
        orden: newFAQ.orden || 0,
        visible: newFAQ.visible !== undefined ? newFAQ.visible : true
      });
      if (created) {
        await loadFAQs();
        setShowFAQModal(false);
        setNewFAQ({ pregunta: '', respuesta: '', orden: 0, visible: true });
        alert('FAQ creada correctamente');
      } else {
        alert('Error al crear la FAQ');
      }
    }
  };

  const handleSaveTestimonio = async () => {
    if (!newTestimonio.nombre_cliente || !newTestimonio.comentario) {
      alert('Por favor completa los campos requeridos');
      return;
    }

    if (editingTestimonio) {
      const success = await updateTestimonio(editingTestimonio.id_, newTestimonio);
      if (success) {
        await loadTestimonios();
        setShowTestimonioModal(false);
        setEditingTestimonio(null);
        setNewTestimonio({
          nombre_cliente: '',
          pais: '',
          imagen: '',
          comentario: '',
          valoracion: 5,
          visible: true
        });
        alert('Testimonio actualizado correctamente');
      } else {
        alert('Error al actualizar el testimonio');
      }
    } else {
      const created = await createTestimonio({
        nombre_cliente: newTestimonio.nombre_cliente!,
        pais: newTestimonio.pais || null,
        imagen: newTestimonio.imagen || null,
        comentario: newTestimonio.comentario!,
        valoracion: newTestimonio.valoracion || 5,
        visible: newTestimonio.visible !== undefined ? newTestimonio.visible : true
      });
      if (created) {
        await loadTestimonios();
        setShowTestimonioModal(false);
        setNewTestimonio({
          nombre_cliente: '',
          pais: '',
          imagen: '',
          comentario: '',
          valoracion: 5,
          visible: true
        });
        alert('Testimonio creado correctamente');
      } else {
        alert('Error al crear el testimonio');
      }
    }
  };
  const handleSaveCountry = async () => {
    if (!newCountry.nombre_pais) {
      alert('Por favor ingresa el nombre del país');
      return;
    }

    if (editingCountry) {
      const success = await updateSiteSettingsCountry(editingCountry.id, newCountry);
      if (success) {
        await loadSiteSettings();
        setShowCountryModal(false);
        setEditingCountry(null);
        setNewCountry({ nombre_pais: '', email: '', phone: '', address: '', horario: '' });
        alert('Configuración actualizada correctamente');
      } else {
        alert('Error al actualizar la configuración');
      }
    } else {
      const created = await createSiteSettingsCountry({
        nombre_pais: newCountry.nombre_pais!,
        email: newCountry.email || null,
        phone: newCountry.phone || null,
        address: newCountry.address || null,
        horario: newCountry.horario || null
      });
      if (created) {
        await loadSiteSettings();
        setShowCountryModal(false);
        setNewCountry({ nombre_pais: '', email: '', phone: '', address: '', horario: '' });
        alert('Configuración creada correctamente');
      } else {
        alert('Error al crear la configuración');
      }
    }
  };

  // Role management functions
  const handleAddRole = async () => {
    if (!newRole.name.trim()) {
      alert('Por favor ingresa un nombre para el rol');
      return;
    }

    const { createRole } = await import('../lib/roles');
    const createdRole = await createRole(newRole.name);
    if (createdRole) {
      await loadRoles();
      setNewRole({ name: '' });
      setShowRoleModal(false);
    } else {
      alert('Error al crear el rol');
    }
  };

  const handleEditRole = (role: any) => {
    setEditingRole(role);
    setNewRole({ name: role.name });
    setShowRoleModal(true);
  };

  const handleUpdateRole = async () => {
    if (!editingRole || !newRole.name.trim()) return;
    
    const { updateRole } = await import('../lib/roles');
    const updatedRole = await updateRole(editingRole.id_role, newRole.name);
    if (updatedRole) {
      await loadRoles();
      setEditingRole(null);
      setNewRole({ name: '' });
      setShowRoleModal(false);
    } else {
      alert('Error al actualizar el rol');
    }
  };

  const handleDeleteRole = async (id: number) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este rol?')) {
      const { deleteRole } = await import('../lib/roles');
      const success = await deleteRole(id);
      if (success) {
        await loadRoles();
      } else {
        alert('Error al eliminar el rol');
      }
    }
  };

  // Permission management functions
  const handleAddPermission = async () => {
    if (!newPermission.role) {
      alert('Por favor selecciona un rol');
      return;
    }

    const { createRolePermission } = await import('../lib/roles');
    const createdPermission = await createRolePermission(newPermission);
    if (createdPermission) {
      await loadRolePermissions();
      setNewPermission({
        role: '',
        administrar_usuarios: false,
        administrar_leads: false,
        Administrar_precios: false
      });
      setShowPermissionModal(false);
    } else {
      alert('Error al crear los permisos');
    }
  };

  const handleEditPermission = (permission: any) => {
    setEditingPermission(permission);
    setNewPermission({
      role: permission.role,
      administrar_usuarios: permission.administrar_usuarios,
      administrar_leads: permission.administrar_leads,
      Administrar_precios: permission.Administrar_precios
    });
    setShowPermissionModal(true);
  };

  const handleUpdatePermission = async () => {
    if (!editingPermission) return;
    
    const { updateRolePermission } = await import('../lib/roles');
    const updatedPermission = await updateRolePermission(editingPermission.id_permissions, newPermission);
    if (updatedPermission) {
      await loadRolePermissions();
      setEditingPermission(null);
      setNewPermission({
        role: '',
        administrar_usuarios: false,
        administrar_leads: false,
        Administrar_precios: false
      });
      setShowPermissionModal(false);
    } else {
      alert('Error al actualizar los permisos');
    }
  };

  const handleDeletePermission = async (id: number) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar estos permisos?')) {
      const { deleteRolePermission } = await import('../lib/roles');
      const success = await deleteRolePermission(id);
      if (success) {
        await loadRolePermissions();
      } else {
        alert('Error al eliminar los permisos');
      }
    }
  };

  const handleUpdateOrderStatus = async (orderId: number, newStatus: string) => {
    const success = await updateRemittanceOrderStatus(orderId, newStatus);
    if (success) {
      loadRemittanceOrders();
      if (selectedOrder && selectedOrder.id_pedido === orderId) {
        setSelectedOrder({ ...selectedOrder, estado: newStatus });
      }
    }
  };

  const handleUpdatePaymentInfo = async (orderId: number, metodoPago: string, referenciaPago: string) => {
    const success = await updateRemittanceOrderPayment(orderId, metodoPago, referenciaPago);
    if (success) {
      loadRemittanceOrders();
      if (selectedOrder && selectedOrder.id_pedido === orderId) {
        setSelectedOrder({ 
          ...selectedOrder, 
          metodo_pago: metodoPago,
          referencia_pago: referenciaPago 
        });
      }
    }
  };

  const openOrderModal = (order: RemittanceOrder) => {
    setSelectedOrder(order);
    setShowOrderModal(true);
    setOrderModalTab(1);
  };

  const closeOrderModal = () => {
    setShowOrderModal(false);
    setSelectedOrder(null);
    setOrderModalTab(1);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pendiente': return 'bg-yellow-100 text-yellow-800';
      case 'contactado': return 'bg-blue-100 text-blue-800';
      case 'cobrado': return 'bg-orange-100 text-orange-800';
      case 'entregado': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getOfferName = (oferta: number) => {
    const offerNames: { [key: number]: string } = {
      1: 'Oferta 1',
      2: 'Oferta 2', 
      3: 'Oferta 3',
      4: 'Envío Personalizado'
    };
    return offerNames[oferta] || 'Desconocida';
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-800';
      case 'lead': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredUsers = users.filter(user => {
    if (activeSection === 'leads') return user.role === 'lead';
    return true;
  });

  const allSidebarItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: Activity
    },
    {
      id: 'estadisticas',
      label: 'Estadisticas',
      icon: BarChart3,
      submenu: [
        { id: 'ingresos-utilidades', label: 'Ingresos Utilidades', icon: DollarSign },
        { id: 'lead-clientes', label: 'Lead y Clientes', icon: Users }
      ]
    },
    {
      id: 'captacion',
      label: 'Captacion',
      icon: UserPlus,
      submenu: [
        { id: 'leads-consultas', label: 'Leads y Consultas', icon: UserCheck },
        { id: 'pedidos-remesas', label: 'Pedidos de Remesas', icon: Send },
        { id: 'registro-manual', label: 'Registro Manual', icon: Edit }
      ]
    },
    {
      id: 'clientes',
      label: 'Clientes',
      icon: Users,
      submenu: [
        { id: 'registrados', label: 'Registrados', icon: UserCheck },
        { id: 'no-registrados', label: 'Usuarios no Registrados', icon: Users }
      ]
    },
    {
      id: 'servicios',
      label: 'Servicios',
      icon: HandHeart,
      submenu: [
        { id: 'ofertas', label: 'Ofertas', icon: ShoppingCart },
        {
          id: 'control-municipios',
          label: 'Control Municipios',
          icon: MapPin,
          submenu: [
            { id: 'servicios-habilitados', label: 'Servicios Habilitados' }
          ]
        }
      ]
    },
    {
      id: 'gestion',
      label: 'Gestion',
      icon: Zap,
      submenu: [
        { id: 'envio-ofertas', label: 'Envio de ofertas', icon: Send }
      ]
    },
    {
      id: 'finanzas',
      label: 'Finanzas',
      icon: DollarSign,
      submenu: [
        {
          id: 'disponibilidad',
          label: 'Disponibilidad',
          icon: Globe,
          submenu: [
            { id: 'servicios-municipios', label: 'Servicios Municipios' }
          ]
        },
        {
          id: 'precios',
          label: 'Precios',
          icon: Percent,
          submenu: [
            { id: 'tasas-cambio', label: 'Tasas de Cambio' }
          ]
        },
        { id: 'metodos-pago', label: 'Metodos de Pagos', icon: CreditCard }
      ]
    },
    {
      id: 'distribucion',
      label: 'Distribucion',
      icon: Send,
      submenu: [
        { id: 'mensajeros', label: 'Mensajeros', icon: Users }
      ]
    },
    {
      id: 'comunicacion',
      label: 'Comunicacion',
      icon: MessageSquare,
      submenu: [
        { id: 'quejas-sugerencias', label: 'Quejas y Sugerencias', icon: MessageSquare }
      ]
    },
    {
      id: 'web_control',
      label: 'Web Control',
      icon: Globe,
      submenu: [
        { id: 'estado', label: 'Estado', icon: Activity },
        { id: 'horario', label: 'Horario', icon: Clock },
        {
          id: 'secciones',
          label: 'Secciones',
          icon: Settings,
          submenu: [
            { id: 'faq', label: 'FAQ' },
            { id: 'testimonios-config', label: 'Testimonios' }
          ]
        }
      ]
    },
    {
      id: 'perfil',
      label: 'Perfil',
      icon: UserIcon,
      submenu: [
        { id: 'ajustes', label: 'Ajustes', icon: Settings },
        { id: 'notificaciones', label: 'Notificaciones', icon: Bell }
      ]
    },
    {
      id: 'configuracion',
      label: 'Configuracion',
      icon: Settings,
      submenu: [
        {
          id: 'usuarios',
          label: 'Usuarios',
          icon: Users,
          submenu: [
            { id: 'administrar', label: 'Administrar' },
            { id: 'roles', label: 'Roles' },
            { id: 'permisos', label: 'Permisos' },
            { id: 'estados', label: 'Estados' }
          ]
        },
        { id: 'email', label: 'Email', icon: Mail },
        { id: 'apis', label: 'Apis', icon: Server },
        { id: 'contacto', label: 'Contacto', icon: Mail },
        {
          id: 'logs',
          label: 'Logs',
          icon: FileText,
          submenu: [
            { id: 'logs-usuarios', label: 'Usuarios' },
            { id: 'logs-sistema', label: 'Sistema' }
          ]
        }
      ]
    }
  ];

  // Filter sidebar items based on role permissions
  const filterMenuItems = (items: any[], roleMenuData: RoleMenu | null): any[] => {
    if (!roleMenuData) {
      // If no role menu data, show nothing
      return [];
    }

    return items
      .map(item => {
        // Create a copy of the item to avoid mutations
        const newItem = { ...item };

        // Check if this menu item has a corresponding field in role_menu
        const fieldName = menuToRoleMenuField[item.id];

        if (fieldName && fieldName in roleMenuData) {
          // Check if the user has permission for this menu
          const hasPermission = roleMenuData[fieldName as keyof RoleMenu];

          if (!hasPermission) {
            return null; // Don't include this menu item
          }
        }

        // If the item has submenu, recursively filter it
        if (item.submenu && item.submenu.length > 0) {
          const filteredSubmenu = filterMenuItems(item.submenu, roleMenuData);
          newItem.submenu = filteredSubmenu;

          // If the parent has a field mapping, keep it even if submenu is empty
          // Otherwise, only keep if submenu has items
          if (!fieldName || !(fieldName in roleMenuData)) {
            if (filteredSubmenu.length === 0) {
              return null;
            }
          }
        }

        return newItem;
      })
      .filter(item => item !== null);
  };

  const sidebarItems = filterMenuItems(allSidebarItems, roleMenu);

  const renderMenuItem = (item: any, level: number = 0) => {
    const hasSubmenu = item.submenu && item.submenu.length > 0;
    const isExpanded = expandedMenus.includes(item.id);
    const isActive = activeSection === item.id;
    const paddingLeft = level === 0 ? 'pl-4' : level === 1 ? 'pl-8' : 'pl-12';

    return (
      <div key={item.id} className={level === 0 ? 'mb-1' : ''}>
        <button
          onClick={() => {
            if (hasSubmenu) {
              toggleMenu(item.id);
            } else {
              setActiveSection(item.id);
            }
          }}
          className={`w-full flex items-center justify-between ${paddingLeft} py-3 rounded-lg text-left transition-all duration-200 ${
            isActive
              ? 'bg-gradient-to-r from-[#00B871] to-[#00D68F] text-white shadow-lg shadow-green-500/30'
              : level === 0
              ? 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
              : 'text-gray-400 hover:bg-gray-700/30 hover:text-gray-200'
          }`}
        >
          <div className="flex items-center">
            {item.icon && level < 2 && (
              <item.icon className={`${level === 0 ? 'w-5 h-5' : 'w-4 h-4'} mr-3 ${
                isActive ? 'text-white' : 'text-gray-400'
              }`} />
            )}
            <span className={`${
              level === 0
                ? 'font-medium text-sm'
                : level === 1
                ? 'text-sm'
                : 'text-xs'
            }`}>
              {item.label}
            </span>
          </div>
          {hasSubmenu && (
            isExpanded ?
              <ChevronDown className="w-4 h-4 mr-2" /> :
              <ChevronRight className="w-4 h-4 mr-2" />
          )}
        </button>

        {hasSubmenu && isExpanded && (
          <div className="mt-1">
            {item.submenu.map((subItem: any) => renderMenuItem(subItem, level + 1))}
          </div>
        )}
      </div>
    );
  };

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#00B871] mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Order Details Modal */}
      {showOrderModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                Detalles del Pedido #{selectedOrder.id_pedido}
              </h3>
              <button
                onClick={() => setShowOrderModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Tabs */}
            <div className="border-b">
              <nav className="flex space-x-8 px-6">
                {[
                  { id: 1, name: 'Información Remitente', icon: UserIcon },
                  { id: 2, name: 'Información Receptor', icon: MapPin },
                  { id: 3, name: 'Información de Cobro', icon: CreditCard },
                  { id: 4, name: 'Información de Pago', icon: DollarSign }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveOrderTab(tab.id)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                      activeOrderTab === tab.id
                        ? 'border-[#00B871] text-[#00B871]'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <tab.icon className="w-4 h-4 mr-2" />
                    {tab.name}
                  </button>
                ))}
              </nav>
            </div>

            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {/* Tab 1: Remitente */}
              {activeOrderTab === 1 && (
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Información del Remitente</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Nombre Completo</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedOrder.fullname_remitente}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Email</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedOrder.correo_remitente}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Teléfono</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedOrder.numero_remitente}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">País</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedOrder.pais_remitente || 'No especificado'}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: Receptor */}
              {activeOrderTab === 2 && (
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Información del Receptor</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Nombre Completo</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedOrder.fullname_receptor}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Carnet de Identidad</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedOrder.carnet_receptor}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Contacto</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedOrder.contacto_receptor}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Provincia</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedOrder.provincia}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Municipio</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedOrder.municipio}</p>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-gray-700">Dirección</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedOrder.direccion}</p>
                    </div>
                    {selectedOrder.detalles && (
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Detalles</label>
                        <p className="mt-1 text-sm text-gray-900">{selectedOrder.detalles}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 3: Método de Cobro */}
              {activeOrderTab === 3 && (
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Método de Cobro</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Método</label>
                      <p className="mt-1 text-sm text-gray-900 capitalize">{selectedOrder.metodo_cobro}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Moneda</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedOrder.monedas_cobro}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Oferta</label>
                      <p className="mt-1 text-sm text-gray-900">Oferta {selectedOrder.oferta}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Importe USD</label>
                      <p className="mt-1 text-sm text-gray-900">${selectedOrder.importe}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Importe a Cobrar</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedOrder.importe_cobrar} {selectedOrder.monedas_cobro}</p>
                    </div>
                    {selectedOrder.tarjeta && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Tarjeta Bancaria</label>
                        <p className="mt-1 text-sm text-gray-900">{selectedOrder.tarjeta}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 4: Información de Pago */}
              {activeOrderTab === 4 && (
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Información de Pago</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Método de Pago</label>
                      <select
                        value={selectedOrder.metodo_pago || ''}
                        onChange={(e) => {
                          const newOrder = { ...selectedOrder, metodo_pago: e.target.value };
                          setSelectedOrder(newOrder);
                        }}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#00B871] focus:border-[#00B871]"
                      >
                        <option value="">Seleccionar método</option>
                        {paymentMethods.map((method) => (
                          <option key={method.id_metodo} value={method.nombre}>
                            {method.nombre}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Referencia de Pago</label>
                      <input
                        type="text"
                        value={selectedOrder.referencia_pago || ''}
                        onChange={(e) => {
                          const newOrder = { ...selectedOrder, referencia_pago: e.target.value };
                          setSelectedOrder(newOrder);
                        }}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#00B871] focus:border-[#00B871]"
                        placeholder="Ingrese referencia"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Fecha de Creación</label>
                      <p className="mt-1 text-sm text-gray-900">
                        {new Date(selectedOrder.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <button
                      onClick={() => {
                        if (selectedOrder.metodo_pago && selectedOrder.referencia_pago) {
                          handleUpdatePaymentInfo(
                            selectedOrder.id_pedido,
                            selectedOrder.metodo_pago,
                            selectedOrder.referencia_pago
                          );
                        }
                      }}
                      className="bg-[#00B871] text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Guardar Información de Pago
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      <div className="flex">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 shadow-2xl transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        <div className="flex items-center justify-between h-24 px-6 border-b border-gray-700/50">
          <div className="flex items-center justify-center w-full">
            <img
              src="/logo png.png"
              alt="RMoney Logo"
              className="h-16 w-auto"
            />
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-400 hover:text-white transition-colors absolute right-4"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="mt-6 px-3 overflow-y-auto h-[calc(100vh-6rem)]">
          {sidebarItems.map((item) => renderMenuItem(item))}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-0">
        {/* Header */}
        <header className="bg-gradient-to-r from-[#00B871] to-[#00D68F] shadow-lg">
          <div className="flex justify-between items-center px-6 py-4">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-white hover:text-gray-100 mr-4"
              >
                <Menu className="w-6 h-6" />
              </button>
              <h1 className="text-2xl font-bold text-white">Panel de Administración</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setActiveSection('ajustes')}
                className="flex items-center px-3 py-2 text-sm font-medium text-white hover:bg-white/20 transition-colors rounded-lg"
                title="Perfil"
              >
                <UserIcon className="w-5 h-5" />
              </button>
              <button
                onClick={() => setActiveSection('notificaciones')}
                className="flex items-center px-3 py-2 text-sm font-medium text-white hover:bg-white/20 transition-colors rounded-lg"
                title="Notificaciones"
              >
                <Bell className="w-5 h-5" />
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center px-4 py-2 text-sm font-medium text-white hover:bg-white/20 transition-colors rounded-lg"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Cerrar Sesión
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="p-6">
          {/* Estadísticas */}
          {activeSection === 'ingresos-utilidades' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <DollarSign className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Ingresos y Utilidades</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600">Módulo de ingresos y utilidades en desarrollo...</p>
              </div>
            </div>
          )}

          {activeSection === 'lead-clientes' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Users className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Estadísticas de Leads y Clientes</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600">Estadísticas de leads y clientes en desarrollo...</p>
              </div>
            </div>
          )}

          {/* Captación */}
          {activeSection === 'leads-consultas' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <UserCheck className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Leads y Consultas</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">Lista de Leads</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teléfono</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {leads.map((lead) => (
                        <tr key={lead.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{lead.nombre_completo}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{lead.email}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{lead.telefono}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(lead.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button className="text-[#00B871] hover:text-green-700 mr-3">
                              <Eye className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'registro-manual' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Edit className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Registro Manual</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600">Módulo de registro manual en desarrollo...</p>
              </div>
            </div>
          )}

          {/* Clientes */}
          {activeSection === 'registrados' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <UserCheck className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Clientes Registrados</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600">Lista de clientes registrados en desarrollo...</p>
              </div>
            </div>
          )}

          {activeSection === 'no-registrados' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Users className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Usuarios no Registrados</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600">Lista de usuarios no registrados en desarrollo...</p>
              </div>
            </div>
          )}

          {/* Servicios */}
          {activeSection === 'ofertas' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <ShoppingCart className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Gestión de Ofertas</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600">Módulo de gestión de ofertas en desarrollo...</p>
              </div>
            </div>
          )}

          {activeSection === 'servicios-habilitados' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Settings className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Servicios Habilitados</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600">Configuración de servicios habilitados en desarrollo...</p>
              </div>
            </div>
          )}

          {activeSection === 'disponibilidad' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Globe className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Disponibilidad</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600">Control de disponibilidad en desarrollo...</p>
              </div>
            </div>
          )}

          {/* Captación */}
          {activeSection === 'pedidos-remesas' && <RemittanceOrders />}

          {/* Gestión */}
          {activeSection === 'envio-ofertas' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Send className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Envío de Ofertas</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600">Sistema de envío de ofertas en desarrollo...</p>
              </div>
            </div>
          )}

          {/* Finanzas */}
          {activeSection === 'disponibilidad' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Globe className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Disponibilidad</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600">Control de disponibilidad en desarrollo...</p>
              </div>
            </div>
          )}

          {activeSection === 'tasas-cambio' && <ExchangeRates />}

          {activeSection === 'servicios-municipios' && <ServiciosMunicipios />}

          {activeSection === 'metodos-pago' && <MetodosPago />}

          {/* Distribución */}
          {activeSection === 'mensajeros' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Users className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Mensajeros</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600">Gestión de mensajeros en desarrollo...</p>
              </div>
            </div>
          )}

          {/* Comunicación */}
          {activeSection === 'quejas-sugerencias' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <MessageSquare className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Quejas y Sugerencias</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600">Gestión de quejas y sugerencias en desarrollo...</p>
              </div>
            </div>
          )}

          {/* Web Control */}
          {activeSection === 'estado' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Activity className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Estado del Sistema</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                {loadingWebControl ? (
                  <p className="text-gray-600">Cargando...</p>
                ) : webControl ? (
                  <div className="space-y-6">
                    <div className="border-b pb-4">
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Estado Actual de la Página Web</h3>
                      <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Estado actual:</p>
                          <p className="text-2xl font-bold text-gray-900">{webControl.state_control}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500">Última actualización:</p>
                          <p className="text-sm text-gray-700">{new Date(webControl.updated_at).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Cambiar Estado</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {typeStateControls.map((state) => (
                          <button
                            key={state.id}
                            onClick={async () => {
                              if (window.confirm(`¿Cambiar estado a "${state.nombre}"?`)) {
                                setLoadingWebControl(true);
                                const success = await updateWebControl(state.nombre);
                                if (success) {
                                  await loadWebControl();
                                  alert('Estado actualizado correctamente');
                                } else {
                                  alert('Error al actualizar el estado');
                                }
                                setLoadingWebControl(false);
                              }
                            }}
                            className={`p-4 rounded-lg border-2 transition-all ${
                              webControl.state_control === state.nombre
                                ? 'border-[#00B871] bg-green-50'
                                : 'border-gray-200 hover:border-[#00B871]'
                            }`}
                          >
                            <div className="text-center">
                              <Activity className={`w-8 h-8 mx-auto mb-2 ${
                                webControl.state_control === state.nombre ? 'text-[#00B871]' : 'text-gray-400'
                              }`} />
                              <p className="font-semibold text-gray-900">{state.nombre}</p>
                              {webControl.state_control === state.nombre && (
                                <p className="text-xs text-[#00B871] mt-1">Estado actual</p>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-600">No se pudo cargar la información del estado del sistema.</p>
                )}
              </div>
            </div>
          )}

          {activeSection === 'horario' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Clock className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Horarios de Trabajo</h2>
                </div>
                <button
                  onClick={() => {
                    setEditingHorario(null);
                    setNewHorario({
                      tipo_horario: '',
                      desde: '',
                      hasta: '',
                      apertura: '',
                      cierre: ''
                    });
                    setShowHorarioModal(true);
                  }}
                  className="bg-[#00B871] text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar Horario
                </button>
              </div>

              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo Horario</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Desde</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hasta</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Apertura</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cierre</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {horarios.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                            No hay horarios registrados
                          </td>
                        </tr>
                      ) : (
                        horarios.map((horario) => (
                          <tr key={horario.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{horario.tipo_horario}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{horario.desde}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{horario.hasta || '-'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{horario.apertura || '-'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{horario.cierre || '-'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <button
                                onClick={() => {
                                  setEditingHorario(horario);
                                  setNewHorario({
                                    tipo_horario: horario.tipo_horario,
                                    desde: horario.desde,
                                    hasta: horario.hasta || '',
                                    apertura: horario.apertura || '',
                                    cierre: horario.cierre || ''
                                  });
                                  setShowHorarioModal(true);
                                }}
                                className="text-[#00B871] hover:text-green-700 mr-3"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={async () => {
                                  if (window.confirm('¿Está seguro de eliminar este horario?')) {
                                    const success = await deleteHorarioTrabajo(horario.id);
                                    if (success) {
                                      await loadHorarios();
                                      alert('Horario eliminado correctamente');
                                    } else {
                                      alert('Error al eliminar el horario');
                                    }
                                  }
                                }}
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
            </div>
          )}

          {/* Perfil */}
          {activeSection === 'ajustes' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Settings className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Ajustes de Perfil</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600">Configuración de perfil en desarrollo...</p>
              </div>
            </div>
          )}

          {activeSection === 'notificaciones' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Bell className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Notificaciones</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600">Centro de notificaciones en desarrollo...</p>
              </div>
            </div>
          )}

          {/* Configuración - Usuarios */}
          {activeSection === 'administrar' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Users className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Administrar Usuarios</h2>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="bg-[#00B871] text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar Usuario
                </button>
              </div>
              
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usuario</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre Completo</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha Creación</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {users.map((user) => (
                        <tr key={user.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.email}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.fullname}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(user.role)}`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(user.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => handleEditUser(user)}
                              className="text-[#00B871] hover:text-green-700 mr-3"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteUser(user.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'roles' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Settings className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Gestión de Roles</h2>
                </div>
                <button
                  onClick={() => setShowRoleModal(true)}
                  className="bg-[#00B871] text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar Rol
                </button>
              </div>
              
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre del Rol</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha Creación</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {roles.map((role) => (
                        <tr key={role.id_role}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{role.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(role.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => handleEditRole(role)}
                              className="text-[#00B871] hover:text-green-700 mr-3"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteRole(role.id_role)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'permisos' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Settings className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Gestión de Permisos</h2>
                </div>
                <button
                  onClick={() => setShowPermissionModal(true)}
                  className="bg-[#00B871] text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar Permisos
                </button>
              </div>
              
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Administrar Usuarios</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Administrar Leads</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Administrar Precios</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {rolePermissions.map((permission) => (
                        <tr key={permission.id_permissions}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{permission.role}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              permission.administrar_usuarios ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {permission.administrar_usuarios ? 'Sí' : 'No'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              permission.administrar_leads ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {permission.administrar_leads ? 'Sí' : 'No'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              permission.Administrar_precios ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {permission.Administrar_precios ? 'Sí' : 'No'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => handleEditPermission(permission)}
                              className="text-[#00B871] hover:text-green-700 mr-3"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeletePermission(permission.id_permissions)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'estados' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Activity className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Usuarios Activos</h2>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usuario</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre Completo</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha Creación</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {activeUsersOnly.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                            No hay usuarios activos
                          </td>
                        </tr>
                      ) : (
                        activeUsersOnly.map((user) => (
                          <tr key={user.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.email}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.fullname}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(user.role)}`}>
                                {user.role}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                                Activo
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(user.created_at).toLocaleDateString()}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Configuración - Email */}
          {activeSection === 'email' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Mail className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Configuración de Email</h2>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <form className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Servidor SMTP
                      </label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                        value={emailSettings.smtp_host}
                        onChange={(e) => setEmailSettings({...emailSettings, smtp_host: e.target.value})}
                        placeholder="smtp.gmail.com"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Puerto SMTP
                      </label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                        value={emailSettings.smtp_port}
                        onChange={(e) => setEmailSettings({...emailSettings, smtp_port: e.target.value})}
                        placeholder="587"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Usuario SMTP
                      </label>
                      <input
                        type="email"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                        value={emailSettings.smtp_user}
                        onChange={(e) => setEmailSettings({...emailSettings, smtp_user: e.target.value})}
                        placeholder="tu-email@gmail.com"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Contraseña SMTP
                      </label>
                      <input
                        type="password"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                        value={emailSettings.smtp_password}
                        onChange={(e) => setEmailSettings({...emailSettings, smtp_password: e.target.value})}
                        placeholder="contraseña-de-aplicación"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Remitente
                      </label>
                      <input
                        type="email"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                        value={emailSettings.from_email}
                        onChange={(e) => setEmailSettings({...emailSettings, from_email: e.target.value})}
                        placeholder="noreply@rmoney.com"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nombre Remitente
                      </label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                        value={emailSettings.from_name}
                        onChange={(e) => setEmailSettings({...emailSettings, from_name: e.target.value})}
                        placeholder="RMoney"
                      />
                    </div>
                  </div>
                  
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-semibold text-blue-900 mb-2">Instrucciones para Gmail:</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Habilita la verificación en 2 pasos en tu cuenta de Gmail</li>
                      <li>• Genera una contraseña de aplicación específica</li>
                      <li>• Usa esa contraseña de aplicación en el campo "Contraseña SMTP"</li>
                    </ul>
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={emailSettingsLoading}
                      className="bg-[#00B871] text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                    >
                      {emailSettingsLoading ? 'Guardando...' : 'Guardar Configuración'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Configuración - APIs */}
          {activeSection === 'apis' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Server className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Configuración de APIs</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600">Configuración de APIs en desarrollo...</p>
              </div>
            </div>
          )}

          {/* Configuración - FAQ */}
          {activeSection === 'faq' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <HelpCircle className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Gestión de FAQ</h2>
                </div>
                <button
                  onClick={() => {
                    setEditingFAQ(null);
                    setNewFAQ({ pregunta: '', respuesta: '', orden: 0, visible: true });
                    setShowFAQModal(true);
                  }}
                  className="bg-[#00B871] text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar FAQ
                </button>
              </div>

              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Orden</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pregunta</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Respuesta</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Visible</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {faqs.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                            No hay preguntas frecuentes registradas
                          </td>
                        </tr>
                      ) : (
                        faqs.map((faq) => (
                          <tr key={faq.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{faq.orden}</td>
                            <td className="px-6 py-4 text-sm font-medium text-gray-900">{faq.pregunta}</td>
                            <td className="px-6 py-4 text-sm text-gray-500">
                              {faq.respuesta.length > 100 ? faq.respuesta.substring(0, 100) + '...' : faq.respuesta}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                faq.visible ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                              }`}>
                                {faq.visible ? 'Visible' : 'Oculto'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <button
                                onClick={() => {
                                  setEditingFAQ(faq);
                                  setNewFAQ({
                                    pregunta: faq.pregunta,
                                    respuesta: faq.respuesta,
                                    orden: faq.orden,
                                    visible: faq.visible
                                  });
                                  setShowFAQModal(true);
                                }}
                                className="text-[#00B871] hover:text-green-700 mr-3"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={async () => {
                                  if (window.confirm('¿Está seguro de eliminar esta pregunta?')) {
                                    const success = await deleteFAQ(faq.id);
                                    if (success) {
                                      await loadFAQs();
                                      alert('FAQ eliminada correctamente');
                                    } else {
                                      alert('Error al eliminar la FAQ');
                                    }
                                  }
                                }}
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
            </div>
          )}

          {/* Configuración - Testimonios */}
          {activeSection === 'testimonios-config' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <MessageSquare className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Gestión de Testimonios</h2>
                </div>
                <button
                  onClick={() => {
                    setEditingTestimonio(null);
                    setNewTestimonio({
                      nombre_cliente: '',
                      pais: '',
                      imagen: '',
                      comentario: '',
                      valoracion: 5,
                      visible: true
                    });
                    setShowTestimonioModal(true);
                  }}
                  className="bg-[#00B871] text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar Testimonio
                </button>
              </div>

              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">País</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Comentario</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valoración</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Visible</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {testimonios.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                            No hay testimonios registrados
                          </td>
                        </tr>
                      ) : (
                        testimonios.map((testimonio) => (
                          <tr key={testimonio.id_}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{testimonio.nombre_cliente}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{testimonio.pais || '-'}</td>
                            <td className="px-6 py-4 text-sm text-gray-500">
                              {testimonio.comentario.length > 100 ? testimonio.comentario.substring(0, 100) + '...' : testimonio.comentario}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {'⭐'.repeat(testimonio.valoracion || 0)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                testimonio.visible ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                              }`}>
                                {testimonio.visible ? 'Visible' : 'Oculto'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <button
                                onClick={() => {
                                  setEditingTestimonio(testimonio);
                                  setNewTestimonio({
                                    nombre_cliente: testimonio.nombre_cliente,
                                    pais: testimonio.pais || '',
                                    imagen: testimonio.imagen || '',
                                    comentario: testimonio.comentario,
                                    valoracion: testimonio.valoracion || 5,
                                    visible: testimonio.visible
                                  });
                                  setShowTestimonioModal(true);
                                }}
                                className="text-[#00B871] hover:text-green-700 mr-3"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={async () => {
                                  if (window.confirm('¿Está seguro de eliminar este testimonio?')) {
                                    const success = await deleteTestimonio(testimonio.id_);
                                    if (success) {
                                      await loadTestimonios();
                                      alert('Testimonio eliminado correctamente');
                                    } else {
                                      alert('Error al eliminar el testimonio');
                                    }
                                  }
                                }}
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
            </div>
          )}

          {/* Configuración - Logs */}
          {activeSection === 'logs-usuarios' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <FileText className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Logs de Usuarios</h2>
                </div>
                <button
                  onClick={loadLogs}
                  disabled={logsLoading}
                  className="bg-[#00B871] text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center disabled:opacity-50"
                >
                  <Activity className="w-4 h-4 mr-2" />
                  {logsLoading ? 'Actualizando...' : 'Actualizar'}
                </button>
              </div>

              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usuario</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acción</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Detalles</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">IP</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {logs.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                            No hay logs disponibles
                          </td>
                        </tr>
                      ) : (
                        logs.map((log, index) => (
                          <tr key={index}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{log.usuario}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                log.accion === 'login' ? 'bg-green-100 text-green-800' :
                                log.accion === 'logout' ? 'bg-red-100 text-red-800' :
                                'bg-blue-100 text-blue-800'
                              }`}>
                                {log.accion}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{log.detalles}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{log.ip}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(log.fecha).toLocaleString()}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'logs-sistema' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Server className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Logs del Sistema</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600">Logs del sistema en desarrollo...</p>
              </div>
            </div>
          )}

          {/* Configuración - Contacto */}
          {activeSection === 'contacto' && <ContactSettings />}

          {/* Web Control - Secciones */}
          {activeSection === 'secciones' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center">
                  <Settings className="w-6 h-6 text-[#00B871] mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Gestión de Secciones</h2>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-600">Configuración de secciones del sitio web en desarrollo...</p>
              </div>
            </div>
          )}
        </main>
      </div>
      </div>

      {/* Add/Edit User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="flex justify-between items-center p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingUser ? 'Editar Usuario' : 'Agregar Usuario'}
              </h3>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingUser(null);
                  setNewUser({ username: '', fullname: '', password: '', rol: 'user' });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                    placeholder="usuario@ejemplo.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nombre Completo</label>
                  <input
                    type="text"
                    value={newUser.fullname}
                    onChange={(e) => setNewUser({ ...newUser, fullname: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                    placeholder="Juan Pérez"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contraseña {editingUser && '(dejar en blanco para no cambiar)'}
                  </label>
                  <input
                    type="password"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                    placeholder="********"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Rol</label>
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                  >
                    <option value="user">Usuario</option>
                    <option value="admin">Administrador</option>
                    <option value="operador">Operador</option>
                  </select>
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingUser(null);
                    setNewUser({ email: '', fullname: '', password: '', role: 'user' });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={editingUser ? handleUpdateUser : handleAddUser}
                  className="px-4 py-2 bg-[#00B871] text-white rounded-lg hover:bg-green-700"
                >
                  {editingUser ? 'Actualizar' : 'Agregar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Role Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="flex justify-between items-center p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingRole ? 'Editar Rol' : 'Agregar Rol'}
              </h3>
              <button
                onClick={() => {
                  setShowRoleModal(false);
                  setEditingRole(null);
                  setNewRole({ name: '' });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nombre del Rol</label>
                  <input
                    type="text"
                    value={newRole.name}
                    onChange={(e) => setNewRole({ name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                    placeholder="Nombre del rol"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowRoleModal(false);
                    setEditingRole(null);
                    setNewRole({ name: '' });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={editingRole ? handleUpdateRole : handleAddRole}
                  className="px-4 py-2 bg-[#00B871] text-white rounded-lg hover:bg-green-700"
                >
                  {editingRole ? 'Actualizar' : 'Agregar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Permission Modal */}
      {showPermissionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="flex justify-between items-center p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingPermission ? 'Editar Permisos' : 'Agregar Permisos'}
              </h3>
              <button
                onClick={() => {
                  setShowPermissionModal(false);
                  setEditingPermission(null);
                  setNewPermission({
                    role: '',
                    administrar_usuarios: false,
                    administrar_leads: false,
                    Administrar_precios: false
                  });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Rol</label>
                  <select
                    value={newPermission.role}
                    onChange={(e) => setNewPermission({ ...newPermission, role: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                    disabled={!!editingPermission}
                  >
                    <option value="">Seleccionar rol</option>
                    {roles.map((role) => (
                      <option key={role.id_role} value={role.name}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={newPermission.administrar_usuarios}
                      onChange={(e) => setNewPermission({ ...newPermission, administrar_usuarios: e.target.checked })}
                      className="rounded border-gray-300 text-[#00B871] focus:ring-[#00B871]"
                    />
                    <span className="ml-2 text-sm text-gray-700">Administrar Usuarios</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={newPermission.administrar_leads}
                      onChange={(e) => setNewPermission({ ...newPermission, administrar_leads: e.target.checked })}
                      className="rounded border-gray-300 text-[#00B871] focus:ring-[#00B871]"
                    />
                    <span className="ml-2 text-sm text-gray-700">Administrar Leads</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={newPermission.Administrar_precios}
                      onChange={(e) => setNewPermission({ ...newPermission, Administrar_precios: e.target.checked })}
                      className="rounded border-gray-300 text-[#00B871] focus:ring-[#00B871]"
                    />
                    <span className="ml-2 text-sm text-gray-700">Administrar Precios</span>
                  </label>
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowPermissionModal(false);
                    setEditingPermission(null);
                    setNewPermission({
                      role: '',
                      administrar_usuarios: false,
                      administrar_leads: false,
                      Administrar_precios: false
                    });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={editingPermission ? handleUpdatePermission : handleAddPermission}
                  className="px-4 py-2 bg-[#00B871] text-white rounded-lg hover:bg-green-700"
                >
                  {editingPermission ? 'Actualizar' : 'Agregar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Horario Modal */}
      {showHorarioModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="flex justify-between items-center p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingHorario ? 'Editar Horario' : 'Agregar Horario'}
              </h3>
              <button
                onClick={() => {
                  setShowHorarioModal(false);
                  setEditingHorario(null);
                  setNewHorario({
                    tipo_horario: '',
                    desde: '',
                    hasta: '',
                    apertura: '',
                    cierre: ''
                  });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de Horario <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newHorario.tipo_horario || ''}
                    onChange={(e) => setNewHorario({ ...newHorario, tipo_horario: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                    placeholder="Ej: Lunes a Viernes"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Desde <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newHorario.desde || ''}
                    onChange={(e) => setNewHorario({ ...newHorario, desde: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                    placeholder="Ej: Lunes"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Hasta</label>
                  <input
                    type="text"
                    value={newHorario.hasta || ''}
                    onChange={(e) => setNewHorario({ ...newHorario, hasta: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                    placeholder="Ej: Viernes"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Hora de Apertura</label>
                  <input
                    type="time"
                    value={newHorario.apertura || ''}
                    onChange={(e) => setNewHorario({ ...newHorario, apertura: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Hora de Cierre</label>
                  <input
                    type="time"
                    value={newHorario.cierre || ''}
                    onChange={(e) => setNewHorario({ ...newHorario, cierre: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowHorarioModal(false);
                    setEditingHorario(null);
                    setNewHorario({
                      tipo_horario: '',
                      desde: '',
                      hasta: '',
                      apertura: '',
                      cierre: ''
                    });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveHorario}
                  className="px-4 py-2 bg-[#00B871] text-white rounded-lg hover:bg-green-700"
                >
                  {editingHorario ? 'Actualizar' : 'Agregar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FAQ Modal */}
      {showFAQModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingFAQ ? 'Editar FAQ' : 'Agregar FAQ'}
              </h3>
              <button
                onClick={() => {
                  setShowFAQModal(false);
                  setEditingFAQ(null);
                  setNewFAQ({ pregunta: '', respuesta: '', orden: 0, visible: true });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pregunta <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newFAQ.pregunta || ''}
                    onChange={(e) => setNewFAQ({ ...newFAQ, pregunta: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                    placeholder="¿Cuál es su pregunta?"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Respuesta <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={newFAQ.respuesta || ''}
                    onChange={(e) => setNewFAQ({ ...newFAQ, respuesta: e.target.value })}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                    placeholder="Escriba la respuesta aquí..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Orden</label>
                    <input
                      type="number"
                      value={newFAQ.orden || 0}
                      onChange={(e) => setNewFAQ({ ...newFAQ, orden: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Visible</label>
                    <select
                      value={newFAQ.visible ? 'true' : 'false'}
                      onChange={(e) => setNewFAQ({ ...newFAQ, visible: e.target.value === 'true' })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                    >
                      <option value="true">Sí</option>
                      <option value="false">No</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowFAQModal(false);
                    setEditingFAQ(null);
                    setNewFAQ({ pregunta: '', respuesta: '', orden: 0, visible: true });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveFAQ}
                  className="px-4 py-2 bg-[#00B871] text-white rounded-lg hover:bg-green-700"
                >
                  {editingFAQ ? 'Actualizar' : 'Agregar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Testimonio Modal */}
      {showTestimonioModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingTestimonio ? 'Editar Testimonio' : 'Agregar Testimonio'}
              </h3>
              <button
                onClick={() => {
                  setShowTestimonioModal(false);
                  setEditingTestimonio(null);
                  setNewTestimonio({
                    nombre_cliente: '',
                    pais: '',
                    imagen: '',
                    comentario: '',
                    valoracion: 5,
                    visible: true
                  });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre del Cliente <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newTestimonio.nombre_cliente || ''}
                    onChange={(e) => setNewTestimonio({ ...newTestimonio, nombre_cliente: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                    placeholder="Juan Pérez"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">País</label>
                    <input
                      type="text"
                      value={newTestimonio.pais || ''}
                      onChange={(e) => setNewTestimonio({ ...newTestimonio, pais: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                      placeholder="España"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Valoración (1-5)</label>
                    <input
                      type="number"
                      value={newTestimonio.valoracion || 5}
                      onChange={(e) => setNewTestimonio({ ...newTestimonio, valoracion: parseInt(e.target.value) || 5 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                      min="1"
                      max="5"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">URL de Imagen</label>
                  <input
                    type="text"
                    value={newTestimonio.imagen || ''}
                    onChange={(e) => setNewTestimonio({ ...newTestimonio, imagen: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                    placeholder="https://ejemplo.com/imagen.jpg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Comentario <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={newTestimonio.comentario || ''}
                    onChange={(e) => setNewTestimonio({ ...newTestimonio, comentario: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                    placeholder="Escriba el comentario del cliente..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Visible</label>
                  <select
                    value={newTestimonio.visible ? 'true' : 'false'}
                    onChange={(e) => setNewTestimonio({ ...newTestimonio, visible: e.target.value === 'true' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                  >
                    <option value="true">Sí</option>
                    <option value="false">No</option>
                  </select>
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowTestimonioModal(false);
                    setEditingTestimonio(null);
                    setNewTestimonio({
                      nombre_cliente: '',
                      pais: '',
                      imagen: '',
                      comentario: '',
                      valoracion: 5,
                      visible: true
                    });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveTestimonio}
                  className="px-4 py-2 bg-[#00B871] text-white rounded-lg hover:bg-green-700"
                >
                  {editingTestimonio ? 'Actualizar' : 'Agregar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Country Modal */}
      {showCountryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingCountry ? 'Editar Configuración de País' : 'Agregar Configuración de País'}
              </h3>
              <button
                onClick={() => {
                  setShowCountryModal(false);
                  setEditingCountry(null);
                  setNewCountry({ nombre_pais: '', email: '', phone: '', address: '', horario: '' });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    País <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newCountry.nombre_pais || ''}
                    onChange={(e) => setNewCountry({ ...newCountry, nombre_pais: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                    placeholder="Ej: Estados Unidos"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <input
                      type="email"
                      value={newCountry.email || ''}
                      onChange={(e) => setNewCountry({ ...newCountry, email: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                      placeholder="contacto@ejemplo.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Teléfono</label>
                    <input
                      type="text"
                      value={newCountry.phone || ''}
                      onChange={(e) => setNewCountry({ ...newCountry, phone: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                      placeholder="+1 234 567 8900"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Dirección</label>
                  <textarea
                    value={newCountry.address || ''}
                    onChange={(e) => setNewCountry({ ...newCountry, address: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                    placeholder="Dirección completa"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Horario</label>
                  <input
                    type="text"
                    value={newCountry.horario || ''}
                    onChange={(e) => setNewCountry({ ...newCountry, horario: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B871]"
                    placeholder="Lunes a Viernes 9:00 AM - 6:00 PM"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowCountryModal(false);
                    setEditingCountry(null);
                    setNewCountry({ nombre_pais: '', email: '', phone: '', address: '', horario: '' });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveCountry}
                  className="px-4 py-2 bg-[#00B871] text-white rounded-lg hover:bg-green-700"
                >
                  {editingCountry ? 'Actualizar' : 'Agregar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;