import {
    useEffect,
    useState
} from 'react';

import {
    Routes,
    Route,
    Navigate,
    Link,
    useNavigate
} from 'react-router-dom';

import api from './api';

function ProtectedRoute({ user, children }) {
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

function AdminRoute({ user, children }) {
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (!user.isAdmin) {
        return <Navigate to="/catalog" replace />;
    }

    return children;
}

function Navbar({ user, onLogout }) {
    return (
        <nav className="navbar">
            <Link className="brand" to="/">
                Productos Seguros
            </Link>

            <div className="navLinks">
                <Link to="/catalog">
                    Catálogo
                </Link>

                {user && (
                    <Link to="/orders">
                        Pedidos
                    </Link>
                )}

                {user?.isAdmin && (
                    <Link to="/admin/products">
                        Administrar
                    </Link>
                )}

                {!user ? (
                    <>
                        <Link to="/login">
                            Iniciar sesión
                        </Link>

                        <Link to="/register">
                            Registro
                        </Link>
                    </>
                ) : (
                    <>
                        <span className="welcome">
                            {user.username}
                            {user.isAdmin
                                ? ' (Administrador)'
                                : ''}
                        </span>

                        <button
                            className="linkButton"
                            onClick={onLogout}
                        >
                            Cerrar sesión
                        </button>
                    </>
                )}
            </div>
        </nav>
    );
}

function HomePage() {
    return (
        <section className="hero">
            <div>
                <p className="eyebrow">
                    PROYECTO FINAL
                </p>

                <h1>
                    Sistema Seguro de Gestión de
                    Productos y Pedidos
                </h1>

                <p>
                    Aplicación web con autenticación,
                    autorización por roles, productos,
                    pedidos y validación de información.
                </p>

                <Link
                    className="primaryButton"
                    to="/catalog"
                >
                    Ver productos
                </Link>
            </div>
        </section>
    );
}

function LoginPage({ onLogin }) {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: '',
        password: ''
    });

    const [error, setError] = useState('');

    const submit = async (event) => {
        event.preventDefault();

        try {
            setError('');

            const user = await onLogin(form);

            if (user.isAdmin) {
                navigate('/admin/products');
            } else {
                navigate('/catalog');
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'No fue posible iniciar sesión'
            );
        }
    };

    return (
        <section className="page">
            <div className="formCard">
                <h2>Iniciar sesión</h2>

                {error && (
                    <div className="error">
                        {error}
                    </div>
                )}

                <form onSubmit={submit}>
                    <label>
                        Correo electrónico
                    </label>

                    <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) =>
                            setForm({
                                ...form,
                                email: e.target.value
                            })
                        }
                    />

                    <label>
                        Contraseña
                    </label>

                    <input
                        type="password"
                        required
                        value={form.password}
                        onChange={(e) =>
                            setForm({
                                ...form,
                                password: e.target.value
                            })
                        }
                    />

                    <button className="primaryButton">
                        Entrar
                    </button>
                </form>
            </div>
        </section>
    );
}

function RegisterPage({ onRegister }) {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        username: '',
        email: '',
        password: ''
    });

    const [error, setError] = useState('');

    const submit = async (event) => {
        event.preventDefault();

        try {
            setError('');

            await onRegister(form);

            navigate('/catalog');

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'No fue posible registrar al usuario'
            );
        }
    };

    return (
        <section className="page">
            <div className="formCard">
                <h2>Crear cuenta</h2>

                {error && (
                    <div className="error">
                        {error}
                    </div>
                )}

                <form onSubmit={submit}>
                    <label>Nombre</label>

                    <input
                        required
                        value={form.username}
                        onChange={(e) =>
                            setForm({
                                ...form,
                                username: e.target.value
                            })
                        }
                    />

                    <label>Correo</label>

                    <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) =>
                            setForm({
                                ...form,
                                email: e.target.value
                            })
                        }
                    />

                    <label>Contraseña</label>

                    <input
                        type="password"
                        minLength="6"
                        required
                        value={form.password}
                        onChange={(e) =>
                            setForm({
                                ...form,
                                password: e.target.value
                            })
                        }
                    />

                    <button className="primaryButton">
                        Registrarse
                    </button>
                </form>
            </div>
        </section>
    );
}

function CatalogPage({ user }) {
    const [products, setProducts] =
        useState([]);

    const [message, setMessage] =
        useState('');

    const loadProducts = async () => {
        try {
            const response =
                await api.get(
                    '/products/getallproducts'
                );

            setProducts(response.data);

        } catch {
            setMessage(
                'No fue posible cargar los productos'
            );
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const buyProduct = async (product) => {
        if (!user) {
            setMessage(
                'Debes iniciar sesión para realizar pedidos'
            );
            return;
        }

        try {
            await api.post(
                '/orders',
                {
                    items: [
                        {
                            product: product._id,
                            quantity: 1
                        }
                    ],

                    payment: {
                        method: 'pickup'
                    },

                    shipping: {
                        name: user.username,
                        address: '',
                        phone: ''
                    }
                }
            );

            setMessage(
                `Pedido realizado: ${product.name}`
            );

            loadProducts();

        } catch (err) {
            setMessage(
                err.response?.data?.message ||
                'No fue posible realizar el pedido'
            );
        }
    };

    return (
        <section className="page wide">
            <div className="pageHeader">
                <div>
                    <p className="eyebrow">
                        CATÁLOGO
                    </p>

                    <h2>
                        Productos disponibles
                    </h2>
                </div>
            </div>

            {message && (
                <div className="notice">
                    {message}
                </div>
            )}

            <div className="productGrid">
                {products.map((product) => (
                    <article
                        className="productCard"
                        key={product._id}
                    >
                        <div className="productImage">
                            {product.image ? (
                                <img
                                    src={product.image}
                                    alt={product.name}
                                />
                            ) : (
                                <span>📦</span>
                            )}
                        </div>

                        <h3>{product.name}</h3>

                        <p>
                            {product.description}
                        </p>

                        <strong>
                            ${Number(
                                product.price
                            ).toFixed(2)}
                        </strong>

                        <span>
                            Existencia:
                            {' '}
                            {product.quantity}
                        </span>

                        {!user?.isAdmin && (
                            <button
                                className="primaryButton"
                                disabled={
                                    product.quantity <= 0
                                }
                                onClick={() =>
                                    buyProduct(product)
                                }
                            >
                                Comprar 1
                            </button>
                        )}
                    </article>
                ))}
            </div>
        </section>
    );
}

function AdminProductsPage() {
    const emptyForm = {
        name: '',
        description: '',
        price: '',
        quantity: '',
        image: ''
    };

    const [products, setProducts] =
        useState([]);

    const [form, setForm] =
        useState(emptyForm);

    const [editingId, setEditingId] =
        useState(null);

    const [message, setMessage] =
        useState('');

    const loadProducts = async () => {
        try {
            const response =
                await api.get('/products');

            setProducts(response.data);

        } catch (err) {
            setMessage(
                err.response?.data?.message ||
                'No fue posible cargar productos'
            );
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const submit = async (event) => {
        event.preventDefault();

        try {
            const data = {
                ...form,
                price: Number(form.price),
                quantity: Number(form.quantity)
            };

            if (editingId) {
                await api.put(
                    `/products/${editingId}`,
                    data
                );

                setMessage(
                    'Producto actualizado correctamente'
                );

            } else {
                await api.post(
                    '/products',
                    data
                );

                setMessage(
                    'Producto creado correctamente'
                );
            }

            setForm(emptyForm);
            setEditingId(null);

            loadProducts();

        } catch (err) {
            setMessage(
                err.response?.data?.message ||
                'No fue posible guardar el producto'
            );
        }
    };

    const editProduct = (product) => {
        setEditingId(product._id);

        setForm({
            name: product.name,
            description: product.description,
            price: product.price,
            quantity: product.quantity,
            image: product.image || ''
        });

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    const deleteProduct = async (id) => {
        try {
            await api.delete(
                `/products/${id}`
            );

            setMessage(
                'Producto eliminado correctamente'
            );

            loadProducts();

        } catch (err) {
            setMessage(
                err.response?.data?.message ||
                'No fue posible eliminar'
            );
        }
    };

    return (
        <section className="page wide">
            <div className="pageHeader">
                <div>
                    <p className="eyebrow">
                        ADMINISTRACIÓN
                    </p>

                    <h2>
                        Gestión de productos
                    </h2>
                </div>
            </div>

            {message && (
                <div className="notice">
                    {message}
                </div>
            )}

            <div className="adminLayout">
                <div className="formCard">
                    <h3>
                        {editingId
                            ? 'Editar producto'
                            : 'Nuevo producto'}
                    </h3>

                    <form onSubmit={submit}>
                        <label>Nombre</label>

                        <input
                            required
                            value={form.name}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    name: e.target.value
                                })
                            }
                        />

                        <label>
                            Descripción
                        </label>

                        <textarea
                            required
                            value={form.description}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    description:
                                        e.target.value
                                })
                            }
                        />

                        <label>Precio</label>

                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            required
                            value={form.price}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    price: e.target.value
                                })
                            }
                        />

                        <label>Cantidad</label>

                        <input
                            type="number"
                            min="0"
                            required
                            value={form.quantity}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    quantity:
                                        e.target.value
                                })
                            }
                        />

                        <label>
                            URL imagen
                        </label>

                        <input
                            value={form.image}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    image: e.target.value
                                })
                            }
                        />

                        <button className="primaryButton">
                            {editingId
                                ? 'Guardar cambios'
                                : 'Crear producto'}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="secondaryButton"
                                onClick={() => {
                                    setEditingId(null);
                                    setForm(emptyForm);
                                }}
                            >
                                Cancelar edición
                            </button>
                        )}
                    </form>
                </div>

                <div className="tableCard">
                    <table>
                        <thead>
                            <tr>
                                <th>Producto</th>
                                <th>Precio</th>
                                <th>Stock</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {products.map(
                                (product) => (
                                    <tr key={product._id}>
                                        <td>
                                            {product.name}
                                        </td>

                                        <td>
                                            $
                                            {Number(
                                                product.price
                                            ).toFixed(2)}
                                        </td>

                                        <td>
                                            {product.quantity}
                                        </td>

                                        <td className="actions">
                                            <button
                                                onClick={() =>
                                                    editProduct(
                                                        product
                                                    )
                                                }
                                            >
                                                Editar
                                            </button>

                                            <button
                                                className="danger"
                                                onClick={() =>
                                                    deleteProduct(
                                                        product._id
                                                    )
                                                }
                                            >
                                                Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                )
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}

function OrdersPage({ user }) {
    const [orders, setOrders] =
        useState([]);

    const [message, setMessage] =
        useState('');

    const loadOrders = async () => {
        try {
            const url =
                user.isAdmin
                    ? '/orders/all'
                    : '/orders/my';

            const response =
                await api.get(url);

            setOrders(response.data);

        } catch (err) {
            setMessage(
                err.response?.data?.message ||
                'No fue posible cargar pedidos'
            );
        }
    };

    useEffect(() => {
        loadOrders();
    }, []);

    const cancelOrder = async (id) => {
        try {
            await api.patch(
                `/orders/${id}/cancel`
            );

            setMessage(
                'Pedido cancelado correctamente'
            );

            loadOrders();

        } catch (err) {
            setMessage(
                err.response?.data?.message ||
                'No fue posible cancelar'
            );
        }
    };

    const updateStatus = async (
        id,
        status
    ) => {
        try {
            await api.patch(
                `/orders/${id}/status`,
                { status }
            );

            setMessage(
                'Estado actualizado'
            );

            loadOrders();

        } catch (err) {
            setMessage(
                err.response?.data?.message ||
                'No fue posible actualizar'
            );
        }
    };

    return (
        <section className="page wide">
            <div className="pageHeader">
                <div>
                    <p className="eyebrow">
                        PEDIDOS
                    </p>

                    <h2>
                        {user.isAdmin
                            ? 'Todos los pedidos'
                            : 'Mis pedidos'}
                    </h2>
                </div>
            </div>

            {message && (
                <div className="notice">
                    {message}
                </div>
            )}

            <div className="orderList">
                {orders.map((order) => (
                    <article
                        className="orderCard"
                        key={order._id}
                    >
                        <div>
                            <strong>
                                Pedido
                                {' '}
                                {order._id.slice(-6)}
                            </strong>

                            <p>
                                Productos:
                                {' '}
                                {order.totalProducts}
                            </p>

                            <p>
                                Total:
                                {' '}
                                $
                                {Number(
                                    order.total
                                ).toFixed(2)}
                            </p>

                            <p>
                                Estado:
                                {' '}
                                <span className="status">
                                    {order.status}
                                </span>
                            </p>
                        </div>

                        {user.isAdmin ? (
                            <select
                                value={order.status}
                                disabled={
                                    order.status ===
                                    'cancelled'
                                }
                                onChange={(e) =>
                                    updateStatus(
                                        order._id,
                                        e.target.value
                                    )
                                }
                            >
                                <option value="received">
                                    Recibido
                                </option>

                                <option value="confirmed">
                                    Confirmado
                                </option>

                                <option value="cancelled">
                                    Cancelado
                                </option>

                                <option value="delivered">
                                    Entregado
                                </option>
                            </select>
                        ) : (
                            order.status !==
                                'cancelled' &&
                            order.status !==
                                'delivered' && (
                                <button
                                    className="danger"
                                    onClick={() =>
                                        cancelOrder(
                                            order._id
                                        )
                                    }
                                >
                                    Cancelar pedido
                                </button>
                            )
                        )}
                    </article>
                ))}

                {orders.length === 0 && (
                    <div className="empty">
                        No existen pedidos.
                    </div>
                )}
            </div>
        </section>
    );
}

function App() {
    const [user, setUser] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    useEffect(() => {
        const verify = async () => {
            try {
                const response =
                    await api.get('/verify');

                setUser(response.data);

            } catch {
                setUser(null);

            } finally {
                setLoading(false);
            }
        };

        verify();
    }, []);

    const login = async (data) => {
        const response =
            await api.post(
                '/login',
                data
            );

        setUser(response.data);

        return response.data;
    };

    const register = async (data) => {
        const response =
            await api.post(
                '/register',
                data
            );

        setUser(response.data);

        return response.data;
    };

    const logout = async () => {
        try {
            await api.post('/logout');
        } finally {
            setUser(null);
            window.location.href = '/login';
        }
    };

    if (loading) {
        return (
            <div className="loading">
                Verificando sesión...
            </div>
        );
    }

    return (
        <>
            <Navbar
                user={user}
                onLogout={logout}
            />

            <Routes>
                <Route
                    path="/"
                    element={<HomePage />}
                />

                <Route
                    path="/catalog"
                    element={
                        <CatalogPage user={user} />
                    }
                />

                <Route
                    path="/login"
                    element={
                        user
                            ? (
                                <Navigate
                                    to={
                                        user.isAdmin
                                            ? '/admin/products'
                                            : '/catalog'
                                    }
                                />
                            )
                            : (
                                <LoginPage
                                    onLogin={login}
                                />
                            )
                    }
                />

                <Route
                    path="/register"
                    element={
                        user
                            ? (
                                <Navigate
                                    to="/catalog"
                                />
                            )
                            : (
                                <RegisterPage
                                    onRegister={
                                        register
                                    }
                                />
                            )
                    }
                />

                <Route
                    path="/orders"
                    element={
                        <ProtectedRoute user={user}>
                            <OrdersPage user={user} />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin/products"
                    element={
                        <AdminRoute user={user}>
                            <AdminProductsPage />
                        </AdminRoute>
                    }
                />

                <Route
                    path="*"
                    element={
                        <Navigate
                            to="/"
                            replace
                        />
                    }
                />
            </Routes>
        </>
    );
}

export default App;