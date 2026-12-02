import { createAsyncThunk } from '@reduxjs/toolkit'
import { anuncioDetalheApi } from '../../api/anuncioDetalhe'
import { ApiError } from '../../api/client'
import { buscarIniciado, buscarSucesso, buscarErro } from './anunciosSlice'
import type {
    Anuncio,
    NovoAnuncioPayload,
    EdicaoAnuncioPayload,
    AlterarEstadoPayload,
} from '../../types'

export const buscarAnuncioThunk = createAsyncThunk<
    Anuncio,
    number,
    { rejectValue: string }
>('anuncios/buscar', async (id, { dispatch, rejectWithValue }) => {
    dispatch(buscarIniciado())

    try {
        const resposta = await anuncioDetalheApi.buscar(id)

        dispatch(buscarSucesso(resposta))

        return resposta
    } catch (erro) {
        const mensagem = erro instanceof ApiError
            ? erro.message
            : 'Erro ao buscar anúncio.'

        dispatch(buscarErro(mensagem))

        return rejectWithValue(mensagem)
    }
})

export const criarAnuncioThunk = createAsyncThunk<
    Anuncio,
    NovoAnuncioPayload,
    { rejectValue: string }
>('anuncios/criar', async (dados, { dispatch, rejectWithValue }) => {
    dispatch(buscarIniciado())

    try {
        const resposta = await anuncioDetalheApi.criar(dados)

        dispatch(buscarSucesso(resposta))

        return resposta
    } catch (erro) {
        const mensagem = erro instanceof ApiError
            ? Object.values(erro.campos ?? {}).join(' ') || erro.message
            : 'Erro ao criar anúncio.'

        dispatch(buscarErro(mensagem))

        return rejectWithValue(mensagem)
    }
})

export const editarAnuncioThunk = createAsyncThunk<
    Anuncio,
    { id: number; dados: EdicaoAnuncioPayload },
    { rejectValue: string }
>('anuncios/editar', async ({ id, dados }, { dispatch, rejectWithValue }) => {
    dispatch(buscarIniciado())

    try {
        const resposta = await anuncioDetalheApi.editar(id, dados)

        dispatch(buscarSucesso(resposta))

        return resposta
    } catch (erro) {
        const mensagem = erro instanceof ApiError
            ? Object.values(erro.campos ?? {}).join(' ') || erro.message
            : 'Erro ao editar anúncio.'

        dispatch(buscarErro(mensagem))

        return rejectWithValue(mensagem)
    }
})

export const alterarEstadoThunk = createAsyncThunk<
    Anuncio,
    { id: number; dados: AlterarEstadoPayload },
    { rejectValue: string }
>('anuncios/alterarEstado', async ({ id, dados }, { dispatch, rejectWithValue }) => {
    dispatch(buscarIniciado())

    try {
        const resposta = await anuncioDetalheApi.alterarEstado(id, dados)

        dispatch(buscarSucesso(resposta))

        return resposta
    } catch (erro) {
        const mensagem = erro instanceof ApiError
            ? erro.message
            : 'Erro ao alterar estado do anúncio.'

        dispatch(buscarErro(mensagem))

        return rejectWithValue(mensagem)
    }
})