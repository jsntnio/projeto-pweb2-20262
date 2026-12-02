import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { alterarEstadoThunk } from '../../features/anuncios/anunciosThunks'
import { useAnuncioDetalhe } from '../../hooks/useAnuncioDetalhe'
import { formatarPreco } from '../../utils/formatters'
import { Button } from '../../components/Button'
import { Select } from '../../components/Select'
import { Loading } from '../../components/Loading'
import type { EstadoAnuncio } from '../../types'
import styles from './AnuncioDetalhe.module.css'

const estados: Record<EstadoAnuncio, string> = {
    ativo: 'Ativo',
    pausado: 'Pausado',
    reservado: 'Reservado',
    vendido: 'Vendido',
    concluido: 'Concluído',
}

const conservacao = {
    novo: 'Novo',
    seminovo: 'Seminovo',
    usado: 'Usado',
}

export function AnuncioDetalhe() {
    const { id } = useParams()
    const navigate = useNavigate()
    const dispatch = useAppDispatch()

    const usuario = useAppSelector((state) => state.auth.usuario)

    const anuncioId = Number(id)

    const { detalhe, carregando, erro } = useAnuncioDetalhe(anuncioId)

    const [fotoSelecionada, setFotoSelecionada] = useState<number | null>(null)

    async function alterarEstado(estado: EstadoAnuncio) {
        try {
            await dispatch(alterarEstadoThunk({
                id: anuncioId,
                dados: { estado },
            })).unwrap()
        } catch { }
    }

    if (!Number.isInteger(anuncioId) || anuncioId <= 0) {
        return <p className={styles.erro}>Anúncio inválido.</p>
    }

    if (carregando && !detalhe) {
        return (
            <div className={styles.status}>
                <Loading size="lg" />
            </div>
        )
    }

    if (!detalhe) {
        return (
            <div className={styles.erro}>
                {erro || 'Anúncio não encontrado.'}
            </div>
        )
    }

    const dono = usuario?.id === detalhe.anunciante.id

    if (!dono && detalhe.estado !== 'ativo') {
        return (
            <div className={styles.status}>
                Este anúncio não está disponível.
            </div>
        )
    }

    const fotoPrincipal = detalhe.fotos.find(
        (foto) => foto.id === fotoSelecionada
    )?.url ?? detalhe.capaUrl

    return (
        <section className={styles.container}>
            <Link
                to={detalhe.modalidade === 'venda' ? '/vendas' : '/doacoes'}
                className={styles.link}
            >
                Voltar para anúncios
            </Link>

            {erro && <div className={styles.erro}>{erro}</div>}

            <div className={styles.content}>
                <div className={styles.galeria}>
                    <img
                        src={fotoPrincipal}
                        alt={detalhe.titulo}
                        className={styles.fotoPrincipal}
                    />

                    <div className={styles.miniaturas}>
                        {detalhe.fotos.map((foto) => (
                            <button
                                key={foto.id}
                                type="button"
                                className={`${styles.miniatura} ${
                                    foto.url === fotoPrincipal ? styles.selecionada : ''
                                }`}
                                onClick={() => setFotoSelecionada(foto.id)}
                                aria-label={`Visualizar foto ${foto.id}`}
                            >
                                <img
                                    src={foto.url}
                                    alt={detalhe.titulo}
                                />
                            </button>
                        ))}
                    </div>
                </div>

                <div className={styles.informacoes}>
                    <span className={styles.categoria}>
                        {detalhe.categoria.nome}
                    </span>

                    <h1>{detalhe.titulo}</h1>

                    <span className={styles.preco}>
                        {formatarPreco(detalhe.preco)}
                    </span>

                    <div className={styles.dados}>
                        <p>
                            <strong>Modalidade: </strong>
                            {detalhe.modalidade === 'venda' ? 'Venda' : 'Doação'}
                        </p>

                        <p>
                            <strong>Conservação: </strong>
                            {conservacao[detalhe.estadoConservacao]}
                        </p>

                        <p>
                            <strong>Estado: </strong>
                            {estados[detalhe.estado]}
                        </p>

                        <p>
                            <strong>Local de entrega: </strong>
                            {detalhe.localEntrega}
                        </p>

                        <p>
                            <strong>Publicado em: </strong>
                            {new Date(detalhe.publicadoEm).toLocaleDateString('pt-BR')}
                        </p>
                    </div>

                    <div className={styles.anunciante}>
                        <h3>Anunciante</h3>

                        <Link
                            to={`/usuarios/${detalhe.anunciante.id}`}
                            className={styles.usuario}
                        >
                            {detalhe.anunciante.fotoUrl ? (
                                <img
                                    src={detalhe.anunciante.fotoUrl}
                                    alt={detalhe.anunciante.nome}
                                    className={styles.avatar}
                                />
                            ) : (
                                <span className={styles.avatar}>
                                    {detalhe.anunciante.nome.charAt(0).toUpperCase()}
                                </span>
                            )}

                            <div>
                                <strong>{detalhe.anunciante.nome}</strong>
                                <p>{detalhe.anunciante.curso.nome}</p>
                            </div>
                        </Link>

                        <Link
                            to={`/usuarios/${detalhe.anunciante.id}`}
                            className={styles.link}
                        >
                            Ver perfil
                        </Link>
                    </div>

                    {dono ? (
                        <div className={styles.actions}>
                            <label htmlFor="estado">Alterar estado</label>

                            <Select
                                id="estado"
                                value={detalhe.estado}
                                onChange={(e) => alterarEstado(
                                    e.target.value as EstadoAnuncio
                                )}
                                disabled={carregando}
                            >
                                <option value="ativo">Ativo</option>
                                <option value="pausado">Pausado</option>
                                <option value="reservado">Reservado</option>

                                {detalhe.modalidade === 'venda' ? (
                                    <option value="vendido">Vendido</option>
                                ) : (
                                    <option value="concluido">Concluído</option>
                                )}
                            </Select>

                            <Button
                                fullWidth
                                disabled={carregando}
                                onClick={() => navigate(
                                    `/anuncios/${detalhe.id}/editar`
                                )}
                            >
                                Editar anúncio
                            </Button>
                        </div>
                    ) : (
                        <div className={styles.actions}>
                            <Button fullWidth variant="outline" disabled>
                                Tenho interesse
                            </Button>

                            <Button fullWidth disabled>
                                Negociar
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            <div className={styles.descricao}>
                <h2>Descrição</h2>
                <p>{detalhe.descricao}</p>
            </div>
        </section>
    )
}