import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Linking, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [cliente, setCliente] = useState('');
  const [servico, setServico] = useState('');
  const [lista, setLista] = useState([]);

  useEffect(() => { carregar(); }, []);
  useEffect(() => { salvar(); }, [lista]);

  async function salvar() {
    await AsyncStorage.setItem('dados', JSON.stringify(lista));
  }

  async function carregar() {
    const dados = await AsyncStorage.getItem('dados');
    if (dados) setLista(JSON.parse(dados));
  }

  function enviarWhatsApp(nome, status) {
    let msg = '';

    if (status === 'Em andamento') {
      msg = `Olá ${nome}, seu veículo já está em processo de estética 🚗✨`;
    } else if (status === 'Finalizado') {
      msg = `Olá ${nome}, seu carro está pronto na RS Estética Automotiva 🚗✅`;
    }

    const url = `https://wa.me/5596991641471?text=${encodeURIComponent(msg)}`;
    Linking.openURL(url);
  }

  function mudarStatus(id) {
    let nome = '';
    let novoStatus = '';

    const nova = lista.map(item => {
      if (item.id === id) {
        nome = item.cliente;

        if (item.status === 'Aguardando') novoStatus = 'Em andamento';
        else if (item.status === 'Em andamento') novoStatus = 'Finalizado';
        else novoStatus = 'Aguardando';

        return { ...item, status: novoStatus };
      }
      return item;
    });

    setLista(nova);

    if (novoStatus !== 'Aguardando') {
      enviarWhatsApp(nome, novoStatus);
    }
  }

  function excluir(id) {
    setLista(lista.filter(i => i.id !== id));
  }

  function adicionar() {
    if (!cliente || !servico) return;
    const novo = { id: Date.now().toString(), cliente, servico, status: 'Aguardando' };
    setLista([novo, ...lista]);
    setCliente('');
    setServico('');
  }

  function cor(status) {
    if (status === 'Aguardando') return '#f39c12';
    if (status === 'Em andamento') return '#3498db';
    return '#2ecc71';
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>RS Estética Automotiva 🚗</Text>

      <TextInput placeholder="Cliente" value={cliente} onChangeText={setCliente} style={styles.input}/>
      <TextInput placeholder="Serviço" value={servico} onChangeText={setServico} style={styles.input}/>

      <TouchableOpacity style={styles.add} onPress={adicionar}>
        <Text style={{color:'#fff'}}>Adicionar</Text>
      </TouchableOpacity>

      <FlatList
        data={lista}
        keyExtractor={i => i.id}
        renderItem={({item}) => (
          <View style={styles.card}>
            <Text style={{fontWeight:'bold'}}>{item.cliente}</Text>
            <Text>{item.servico}</Text>

            <TouchableOpacity onPress={()=>mudarStatus(item.id)} style={[styles.status,{backgroundColor:cor(item.status)}]}>
              <Text style={{color:'#fff'}}>{item.status}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={()=>excluir(item.id)} style={styles.del}>
              <Text style={{color:'#fff'}}>Excluir</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:{flex:1,padding:20,marginTop:40},
  title:{fontSize:22,fontWeight:'bold'},
  input:{borderWidth:1,marginTop:10,padding:10,borderRadius:8},
  add:{backgroundColor:'#e74c3c',padding:10,marginTop:10,alignItems:'center',borderRadius:8},
  card:{backgroundColor:'#fff',padding:10,marginTop:10,borderRadius:10},
  status:{marginTop:5,padding:5,borderRadius:5,alignItems:'center'},
  del:{marginTop:5,padding:5,backgroundColor:'#c0392b',borderRadius:5,alignItems:'center'}
});
