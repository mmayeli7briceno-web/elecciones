create database eleccion;
use eleccion;

create table if not exists procesos(
idpro int unsigned not null auto_increment primary key,
nombre varchar(50),
estado boolean default true
)ENGINE=INNODB;

create table if not exists trabajadores(
idtra int unsigned not null auto_increment primary key,
dni char(8) not null unique,
apellidos varchar(50) not null,
nombres varchar(50) not null,
genero char(1) not null check(genero in ('M', 'F', 'm', 'f')),
fechanac date not null,
tipocontrato VARCHAR(15) NOT NULL CHECK (tipocontrato IN ('DIRECTO', 'TERCERO'))
)ENGINE=INNODB;

create table if not exists candidatos(
idcan int unsigned not null auto_increment primary key,
idpro int unsigned not null,
idtra int unsigned not null,
slogan varchar(100) not null,

foreign key (idpro) references procesos(idpro),
foreign key (idtra) references trabajadores(idtra)
)ENGINE=INNODB;

create table if not exists propuestas(
idprop int unsigned not null auto_increment primary key,
idcan int unsigned not null,
descripcion varchar(200) not null,

foreign key (idcan) references candidatos(idcan)
)ENGINE=INNODB;

create table if not exists sufragios(
idsuf int unsigned not null auto_increment primary key,
idpro int unsigned not null,
idtra int unsigned not null,
idcan int unsigned not null,
fecha_hora datetime default current_timestamp,

foreign key (idpro) references procesos(idpro),
foreign key (idtra) references trabajadores(idtra),
foreign key (idcan) references candidatos(idcan)
)ENGINE=INNODB;

-- INSERCIONES

INSERT INTO procesos (idpro, nombre, estado) VALUES
(1, 'Deportes 2027-1', TRUE),
(2, 'Seguridad 2027-1', TRUE),
(3, 'Capacitaciones 2027-1', FALSE);

INSERT INTO trabajadores
(idtra, dni, apellidos, nombres, genero, fechanac, tipocontrato)
VALUES
(1, '70123451', 'Perez Lopez', 'Juan', 'M', '1995-04-12', 'DIRECTO'),
(2, '70123452', 'Garcia Torres', 'Luis', 'M', '1992-08-20', 'DIRECTO'),
(3, '70123453', 'Ramirez Diaz', 'Carlos', 'M', '1990-02-15', 'TERCERO'),

(4, '70123454', 'Flores Ruiz', 'Magaly', 'F', '1996-06-10', 'DIRECTO'),
(5, '70123455', 'Castro Vega', 'Oscar', 'M', '1993-11-25', 'TERCERO'),
(6, '70123456', 'Rojas Leon', 'Pedro', 'M', '1989-09-18', 'DIRECTO'),

(7, '70123457', 'Mendoza Silva', 'Roxana', 'F', '1994-03-22', 'DIRECTO'),
(8, '70123458', 'Vargas Soto', 'Julia', 'F', '1997-07-14', 'TERCERO'),
(9, '70123459', 'Herrera Cruz', 'Rodrigo', 'M', '1991-12-05', 'DIRECTO');

INSERT INTO trabajadores
(idtra, dni, apellidos, nombres, genero, fechanac, tipocontrato)
VALUES
(10, '70123460', 'Sanchez Ruiz', 'Andres', 'M', '1995-01-10', 'DIRECTO'),
(11, '70123461', 'Lopez Perez', 'Maria', 'F', '1998-02-15', 'DIRECTO'),
(12, '70123462', 'Torres Diaz', 'Miguel', 'M', '1992-03-20', 'TERCERO'),
(13, '70123463', 'Vega Flores', 'Ana', 'F', '1996-04-25', 'DIRECTO'),
(14, '70123464', 'Leon Castro', 'Jose', 'M', '1994-05-12', 'TERCERO'),
(15, '70123465', 'Silva Rojas', 'Carmen', 'F', '1997-06-18', 'DIRECTO'),
(16, '70123466', 'Soto Mendoza', 'Pedro', 'M', '1990-07-22', 'DIRECTO'),
(17, '70123467', 'Cruz Vargas', 'Lucia', 'F', '1993-08-30', 'TERCERO'),
(18, '70123468', 'Diaz Herrera', 'Fernando', 'M', '1991-09-14', 'DIRECTO'),
(19, '70123469', 'Ruiz Sanchez', 'Elena', 'F', '1995-10-11', 'DIRECTO'),
(20, '70123470', 'Perez Torres', 'Jorge', 'M', '1992-11-19', 'TERCERO'),
(21, '70123471', 'Flores Leon', 'Patricia', 'F', '1998-12-21', 'DIRECTO'),
(22, '70123472', 'Castro Silva', 'Manuel', 'M', '1994-01-17', 'DIRECTO'),
(23, '70123473', 'Rojas Vega', 'Diana', 'F', '1996-02-23', 'TERCERO'),
(24, '70123474', 'Mendoza Ruiz', 'Alberto', 'M', '1993-03-28', 'DIRECTO'),
(25, '70123475', 'Vargas Diaz', 'Rosa', 'F', '1997-04-16', 'DIRECTO'),
(26, '70123476', 'Herrera Lopez', 'David', 'M', '1990-05-24', 'TERCERO'),
(27, '70123477', 'Sanchez Castro', 'Gabriela', 'F', '1995-06-29', 'DIRECTO'),
(28, '70123478', 'Torres Flores', 'Ricardo', 'M', '1992-07-13', 'DIRECTO'),
(29, '70123479', 'Leon Perez', 'Monica', 'F', '1998-08-09', 'TERCERO');

INSERT INTO candidatos
(idcan, idpro, idtra, slogan)
VALUES
-- Proceso 1: Deportes
(1, 1, 1, 'El deporte es salud'),
(2, 1, 2, 'Mente sana en cuerpo sano'),
(3, 1, 3, 'El deporte nos hace bien'),

-- Proceso 2: Seguridad
(4, 2, 4, 'Tu seguridad es nuestra prioridad'),
(5, 2, 5, 'Trabajamos por un lugar seguro'),
(6, 2, 6, 'La prevencion es responsabilidad de todos'),

-- Proceso 3: Capacitaciones
(7, 3, 7, 'Aprender para crecer'),
(8, 3, 8, 'Mas conocimiento, mejores resultados'),
(9, 3, 9, 'Capacitandonos llegamos mas lejos');

INSERT INTO propuestas
(idprop, idcan, descripcion)
VALUES
-- Candidato 1
(1, 1, 'Organizar campeonatos deportivos internos'),
(2, 1, 'Implementar actividades deportivas semanales'),
(3, 1, 'Promover pausas activas para los trabajadores'),

-- Candidato 2
(4, 2, 'Crear espacios para practicar deportes'),
(5, 2, 'Realizar competencias entre departamentos'),
(6, 2, 'Fomentar habitos de vida saludable'),

-- Candidato 3
(7, 3, 'Mejorar las instalaciones deportivas'),
(8, 3, 'Organizar eventos deportivos mensuales'),
(9, 3, 'Incentivar la participacion de todos'),

-- Candidato 4
(10, 4, 'Implementar camaras de seguridad'),
(11, 4, 'Mejorar la iluminacion de las instalaciones'),
(12, 4, 'Establecer protocolos de emergencia'),

-- Candidato 5
(13, 5, 'Realizar capacitaciones de seguridad'),
(14, 5, 'Señalizar las zonas de riesgo'),
(15, 5, 'Entregar equipos de proteccion personal'),

-- Candidato 6
(16, 6, 'Realizar inspecciones de seguridad'),
(17, 6, 'Implementar brigadas de emergencia'),
(18, 6, 'Promover la prevencion de accidentes'),

-- Candidato 7
(19, 7, 'Ofrecer cursos gratuitos al personal'),
(20, 7, 'Implementar capacitaciones virtuales'),
(21, 7, 'Promover el desarrollo profesional'),

-- Candidato 8
(22, 8, 'Realizar talleres de tecnologia'),
(23, 8, 'Brindar capacitaciones por departamento'),
(24, 8, 'Evaluar los conocimientos adquiridos'),

-- Candidato 9
(25, 9, 'Crear un calendario de capacitaciones'),
(26, 9, 'Invitar a especialistas para dictar cursos'),
(27, 9, 'Entregar certificados de participacion');

INSERT INTO sufragios
(idsuf, idpro, idtra, idcan)
VALUES
(1, 1, 10, 1),
(2, 1, 11, 2),
(3, 1, 12, 1),
(4, 1, 13, 3),
(5, 1, 14, 2),
(6, 1, 15, 1),
(7, 1, 16, 1),
(8, 1, 17, 3),
(9, 1, 18, 2),
(10, 1, 19, 1),
(11, 1, 20, 2),
(12, 1, 21, 1),
(13, 1, 22, 3),
(14, 1, 23, 1),
(15, 1, 24, 2),
(16, 1, 25, 1),
(17, 1, 26, 3),
(18, 1, 27, 1),
(19, 1, 28, 2),
(20, 1, 29, 1);

select * from candidatos;