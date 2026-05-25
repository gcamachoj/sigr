FROM nginx:alpine

# Este comando copia todo el contenido de la raíz al directorio público de Nginx
COPY . /usr/share/nginx/html

# Exponer el puerto estándar HTTP
EXPOSE 80

# Ejecutar Nginx en primer plano (daemon off) para evitar que el proceso principal termine y el contenedor se apague
CMD ["nginx", "-g", "daemon off;"]