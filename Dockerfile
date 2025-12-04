# ---- Estágio 1: Build ----
# Use uma imagem Node para construir o projeto
FROM node:18-alpine AS builder

# Defina o diretório de trabalho
WORKDIR /app

# Copie package.json e package-lock.json (ou yarn.lock, etc.)
COPY package*.json ./

# Instale TODAS as dependências, incluindo as de desenvolvimento, necessárias para o build
RUN npm install

# Copie o restante do código-fonte da aplicação
COPY . .

# Execute o script de build para gerar os arquivos estáticos na pasta /app/dist
RUN npm run build


# ---- Estágio 2: Produção ----
# Use uma imagem Nginx super leve
FROM nginx:stable-alpine

# Copie os arquivos estáticos construídos no estágio anterior para a pasta padrão do Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Copie a configuração personalizada do Nginx (vamos criá-la a seguir)
# Isso é crucial para que o roteamento do React (React Router) funcione corretamente
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Exponha a porta 80, que é a porta padrão do Nginx
EXPOSE 80

# Comando para iniciar o Nginx em modo "foreground" (padrão para contêineres)
CMD ["nginx", "-g", "daemon off;"]