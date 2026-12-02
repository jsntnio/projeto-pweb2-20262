import { http } from './client'
import type {
    Anuncio,
    NovoAnuncioPayload,
    EdicaoAnuncioPayload,
    AlterarEstadoPayload,
    Categoria,
    OpcaoEstadoConservacao,
} from '../types'

function montarFormData(dados: NovoAnuncioPayload | EdicaoAnuncioPayload) {
    const formData = new FormData()

    formData.append('titulo', dados.titulo)
    formData.append('descricao', dados.descricao)
    formData.append('modalidade', dados.modalidade)
    formData.append('estadoConservacao', dados.estadoConservacao)
    formData.append('categoriaId', String(dados.categoriaId))
    formData.append('localEntrega', dados.localEntrega)

    if (dados.preco !== null) {
        formData.append('preco', String(dados.preco))
    }

    dados.fotos.forEach((foto) => {
        formData.append('fotos', foto)
    })

    if ('fotosMantidas' in dados) {
        dados.fotosMantidas.forEach((id) => {
            formData.append('fotosMantidas', String(id))
        })

        if (dados.capaId !== undefined) {
            formData.append('capaId', String(dados.capaId))
        }
    }

    if (dados.capaIndice !== undefined) {
        formData.append('capaIndice', String(dados.capaIndice))
    }

    return formData
}

export const anuncioDetalheApi = {
    buscar: (id: number) => {
        return http.get<Anuncio>(`/anuncios/${id}`)
    },

    criar: (dados: NovoAnuncioPayload) => {
        return http.postMultipart<Anuncio>(
            '/anuncios',
            montarFormData(dados)
        )
    },

    editar: (id: number, dados: EdicaoAnuncioPayload) => {
        return http.putMultipart<Anuncio>(
            `/anuncios/${id}`,
            montarFormData(dados)
        )
    },

    alterarEstado: (id: number, dados: AlterarEstadoPayload) => {
        return http.patch<Anuncio>(`/anuncios/${id}/estado`, dados)
    },

    listarCategorias: () => {
        return http.get<Categoria[]>('/categorias')
    },

    listarEstadosConservacao: () => {
        return http.get<OpcaoEstadoConservacao[]>('/estados-conservacao')
    },
}