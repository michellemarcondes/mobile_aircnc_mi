import { useState, useEffect } from 'react';
import { StyleSheet, KeyboardAvoidingView, Platform, Text, View, Image, TextInput, TouchableOpacity, Alert } from 'react-native';
// 1. Importar o Zod
import { z } from 'zod';
import logo from '../assets/logo.png';

import api from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../routes';

// 2. Definir o esquema de validação
const loginSchema = z.object({
  email: z.string().trim()
    .min(1, "O e-mail é obrigatório.")
    .email("Formato de e-mail inválido."),
  techs: z.string().trim()
    .min(1, "Preencha pelo menos uma tecnologia."),
});


type LoginScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Login'>
}

export function Login({navigation}:LoginScreenProps){
    const [email, setEmail] = useState('');
    const [techs, setTechs]  = useState('');
    // 3. Criar um estado para armazenar os erros
    const [errors, setErrors] = useState<{ email?: string; techs?: string }>({});
 
    useEffect( () =>{
      AsyncStorage.getItem('user').then( user=> {
        if (user) navigation.navigate('List')
      })
    },[])
 
    async function handleSubmit(){
      // Limpa os erros anteriores a cada nova tentativa
      setErrors({});
      try {
        // 4. Validar os dados do formulário
        loginSchema.parse({ email, techs });
        
        // Se a validação passar, o código abaixo é executado
        const response = await api.post('/session', {email})
        const { _id } = response.data;
        await AsyncStorage.setItem('user', _id);
        await AsyncStorage.setItem('techs', techs);
        navigation.navigate('List');

      } catch (error) {
        // 5. Se a validação falhar, captura os erros
        if (error instanceof z.ZodError) {
          const fieldErrors = error.flatten().fieldErrors;
          setErrors({
            email: fieldErrors.email?.[0], // Pega a primeira mensagem de erro para o email
            techs: fieldErrors.techs?.[0], // Pega a primeira mensagem de erro para as techs
          });
        } else {
          // Trata outros tipos de erro (ex: falha na API)
          console.error("Erro na requisição:", error);
          Alert.alert("Erro", "Não foi possível fazer login. Tente novamente.");
        }
      }
    }
 
    return (
      <KeyboardAvoidingView behavior='padding' style={styles.container}>
        <Image source={logo}></Image>
        <View style={styles.form}>
          <Text style={styles.label}>SEU E-MAIL..*</Text>
          <TextInput 
            style={styles.input}
            placeholder='Seu e-mail'
            placeholderTextColor="#999"
            keyboardType='email-address'
            autoCapitalize='none'
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
          />
          {/* 6. Exibir a mensagem de erro do e-mail, se houver */}
          {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
            
          <Text style={styles.label}>TECNOLOGIAS... *</Text>
          <TextInput 
            style={styles.input}
            placeholder='Tecnologias de interesse'
            placeholderTextColor="#999"
            autoCapitalize='words'
            autoCorrect={false}
            value={techs}
            onChangeText={setTechs}
          />
          {/* 7. Exibir a mensagem de erro das tecnologias, se houver */}
          {errors.techs && <Text style={styles.errorText}>{errors.techs}</Text>}

          <TouchableOpacity 
            style={styles.button}
            onPress={handleSubmit}
          >
            <Text style={styles.buttonText}>Encontrar spots...</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    form:{
      alignSelf:'stretch',
      paddingHorizontal:30,
      marginTop:30,
    },
    label:{
      fontWeight:'bold',
      color:'#444',
      marginBottom:8,
    },
    input:{
      borderWidth:1,
      borderColor:'#ddd',
      paddingHorizontal:20,
      fontSize:16,
      color:'#444',
      height:44,
      marginBottom:20,
      borderRadius:2
    }, 
    button:{
      height:42,
      backgroundColor:'#f05a5b',
      justifyContent:'center',
      alignItems:'center',
      borderRadius:2
    },
    buttonText:{
      color: '#fff',
      fontWeight:'bold',
      fontSize:16
    },
    // Adicionado estilo para o texto de erro
    errorText: {
      color: 'red',
      marginTop: -15, // Puxa o texto para mais perto do input
      marginBottom: 10,
      alignSelf: 'flex-start',
    }
});