import { Component } from 'react'

class ErrorBoundary extends Component {
    state = { hasError: false }

    static getDerivedStateFromError() {
        return { hasError: true }
    }

    componentDidCatch(error, info) {
        console.error('Uncaught UI error:', error, info)
    }

    render() {
        if (!this.state.hasError) return this.props.children

        return (
            <div style={{
                minHeight: '100vh',
                display: 'grid',
                placeItems: 'center',
                background: 'var(--primary-color, #0F110E)',
                color: '#fff',
                fontFamily: "'Poppins', sans-serif",
                textAlign: 'center',
                padding: '24px',
            }}>
                <div>
                    <p style={{ color: '#E5C98B', letterSpacing: '0.18em', fontSize: '0.75rem' }}>BRISTO</p>
                    <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '2.6rem', fontWeight: 400 }}>
                        Something went wrong
                    </h1>
                    <p style={{ opacity: 0.6 }}>We could not load this page. Please try again.</p>
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        style={{
                            marginTop: '16px',
                            padding: '13px 26px',
                            border: '1px solid #E5C98B',
                            background: '#E5C98B',
                            color: '#0F110E',
                            fontFamily: 'inherit',
                            fontSize: '0.78rem',
                            letterSpacing: '0.16em',
                            textTransform: 'uppercase',
                            cursor: 'pointer',
                        }}
                    >
                        Reload
                    </button>
                </div>
            </div>
        )
    }
}

export default ErrorBoundary
