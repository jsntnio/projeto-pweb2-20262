import { useNavigate, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { editarAnuncioThunk } from '../../features/anuncios/anunciosThunks'
import { useAnuncioDetalhe } from '../../hooks/useAnuncioDetalhe'
import { FormAnuncio } from '../../components/FormAnuncio'
import { Loading } from '../../components/Loading'
import { Button } from '../../components/Button'
import type { NovoAnuncioPayload, EdicaoAnuncioPayload } from '../../types'

export function AnuncioEditar() {
    const { id } = useParams()
    const dispatch = useAppDispatch()
    const navigate = useNavigate()

    const anuncioId = Number(id)

    const usuario = useAppSelector((state) => state.auth.usuario)

    const { detalhe, carregando, erro } = useAnuncioDetalhe(anuncioId)

    async function handleSalvar(dados: NovoAnuncioPayload | EdicaoAnuncioPayload) {
        if (!('fotosMantidas' in dados)) return

        const anuncio = await dispatch(editarAnuncioThunk({
            id: anuncioId,
            dados,
        })).unwrap()

        navigate(`/anuncios/${anuncio.id}`)
    }

    if (!Number.isInteger(anuncioId) || anuncioId <= 0) {
        return <p>Anúncio inválido.</p>
    }

    if (carregando && !detalhe) {
        return <Loading size="lg" />
    }

    if (!detalhe) {
        return <p>{erro || 'Anúncio não encontrado.'}</p>
    }

    if (usuario?.id !== detalhe.anunciante.id) {
        return (
            <div>
                <h1>Acesso não permitido</h1>

                <p>Você só pode editar seus próprios anúncios.</p>

                <Button onClick={() => navigate(`/anuncios/${anuncioId}`)}>
                    Voltar ao anúncio
                </Button>
            </div>
        )
    }

    return (
        <FormAnuncio
            key={detalhe.id}
            anuncio={detalhe}
            carregando={carregando}
            erro={erro}
            onSalvar={handleSalvar}
            onCancelar={() => navigate(`/anuncios/${anuncioId}`)}
        />
    )
}