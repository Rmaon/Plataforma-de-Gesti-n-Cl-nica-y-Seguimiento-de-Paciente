--
-- PostgreSQL database dump
--

\restrict PxpemLlGRSeHenWeycFCsOdKkxiey34itadfcxRXszhATb97N3wxDopTK3eIcYf

-- Dumped from database version 16.14
-- Dumped by pg_dump version 16.14

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: enum_citas_estado; Type: TYPE; Schema: public; Owner: clinica_user
--

CREATE TYPE public.enum_citas_estado AS ENUM (
    'pendiente',
    'en_curso',
    'finalizada',
    'cancelada'
);


ALTER TYPE public.enum_citas_estado OWNER TO clinica_user;

--
-- Name: enum_usuarios_rol; Type: TYPE; Schema: public; Owner: clinica_user
--

CREATE TYPE public.enum_usuarios_rol AS ENUM (
    'admin',
    'medico',
    'recepcionista'
);


ALTER TYPE public.enum_usuarios_rol OWNER TO clinica_user;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: citas; Type: TABLE; Schema: public; Owner: clinica_user
--

CREATE TABLE public.citas (
    id integer NOT NULL,
    paciente_id integer NOT NULL,
    medico_id integer NOT NULL,
    fecha date NOT NULL,
    hora_inicio time without time zone NOT NULL,
    hora_fin time without time zone,
    estado public.enum_citas_estado DEFAULT 'pendiente'::public.enum_citas_estado,
    motivo text,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


ALTER TABLE public.citas OWNER TO clinica_user;

--
-- Name: citas_id_seq; Type: SEQUENCE; Schema: public; Owner: clinica_user
--

CREATE SEQUENCE public.citas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.citas_id_seq OWNER TO clinica_user;

--
-- Name: citas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: clinica_user
--

ALTER SEQUENCE public.citas_id_seq OWNED BY public.citas.id;


--
-- Name: configuracion; Type: TABLE; Schema: public; Owner: clinica_user
--

CREATE TABLE public.configuracion (
    clave character varying(100) NOT NULL,
    valor text NOT NULL
);


ALTER TABLE public.configuracion OWNER TO clinica_user;

--
-- Name: pacientes; Type: TABLE; Schema: public; Owner: clinica_user
--

CREATE TABLE public.pacientes (
    id integer NOT NULL,
    nombre character varying(100) NOT NULL,
    apellidos character varying(150) NOT NULL,
    dni character varying(20),
    fecha_nacimiento date,
    telefono character varying(20),
    email character varying(150),
    direccion text,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


ALTER TABLE public.pacientes OWNER TO clinica_user;

--
-- Name: pacientes_id_seq; Type: SEQUENCE; Schema: public; Owner: clinica_user
--

CREATE SEQUENCE public.pacientes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.pacientes_id_seq OWNER TO clinica_user;

--
-- Name: pacientes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: clinica_user
--

ALTER SEQUENCE public.pacientes_id_seq OWNED BY public.pacientes.id;


--
-- Name: usuarios; Type: TABLE; Schema: public; Owner: clinica_user
--

CREATE TABLE public.usuarios (
    id integer NOT NULL,
    nombre character varying(100) NOT NULL,
    apellidos character varying(150) NOT NULL,
    email character varying(150) NOT NULL,
    contrasena character varying(255) NOT NULL,
    rol public.enum_usuarios_rol NOT NULL,
    especialidad character varying(100),
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


ALTER TABLE public.usuarios OWNER TO clinica_user;

--
-- Name: usuarios_id_seq; Type: SEQUENCE; Schema: public; Owner: clinica_user
--

CREATE SEQUENCE public.usuarios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.usuarios_id_seq OWNER TO clinica_user;

--
-- Name: usuarios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: clinica_user
--

ALTER SEQUENCE public.usuarios_id_seq OWNED BY public.usuarios.id;


--
-- Name: citas id; Type: DEFAULT; Schema: public; Owner: clinica_user
--

ALTER TABLE ONLY public.citas ALTER COLUMN id SET DEFAULT nextval('public.citas_id_seq'::regclass);


--
-- Name: pacientes id; Type: DEFAULT; Schema: public; Owner: clinica_user
--

ALTER TABLE ONLY public.pacientes ALTER COLUMN id SET DEFAULT nextval('public.pacientes_id_seq'::regclass);


--
-- Name: usuarios id; Type: DEFAULT; Schema: public; Owner: clinica_user
--

ALTER TABLE ONLY public.usuarios ALTER COLUMN id SET DEFAULT nextval('public.usuarios_id_seq'::regclass);


--
-- Data for Name: citas; Type: TABLE DATA; Schema: public; Owner: clinica_user
--

COPY public.citas (id, paciente_id, medico_id, fecha, hora_inicio, hora_fin, estado, motivo, created_at, updated_at) FROM stdin;
1	1	2	2026-05-22	09:03:25	09:31:20	pendiente	Revisión anual	2026-05-16 09:56:05+00	2026-05-16 09:11:05+00
2	2	2	2026-05-23	10:05:44	10:35:24	pendiente	Primera consulta	2026-05-16 09:13:45+00	2026-05-16 09:16:15+00
3	1	2	2026-05-16	09:07:24	09:34:41	finalizada	Revisión tensión arterial	2026-05-15 17:09:46+00	2026-05-16 09:39:29+00
4	2	2	2026-05-16	09:32:52	10:02:33	finalizada	Dolor lumbar crónico	2026-05-15 17:54:48+00	2026-05-16 10:07:17+00
5	3	4	2026-05-16	10:03:01	10:34:52	finalizada	Electrocardiograma control	2026-05-15 17:54:04+00	2026-05-16 10:36:23+00
6	4	4	2026-05-16	10:37:44	11:03:59	finalizada	Primera consulta cardiología	2026-05-15 18:08:33+00	2026-05-16 11:06:47+00
7	5	2	2026-05-16	11:06:01	11:31:00	cancelada	Consulta general	2026-05-15 18:08:15+00	2026-05-16 08:48:14+00
8	1	4	2026-05-16	12:06:02	12:34:26	finalizada	Revisión Holter 24h	2026-05-15 17:51:02+00	2026-05-16 12:39:05+00
9	2	2	2026-05-17	09:01:27	09:35:50	finalizada	Seguimiento dolor lumbar	2026-05-16 18:14:42+00	2026-05-17 09:39:05+00
10	6	4	2026-05-17	09:30:38	10:04:51	finalizada	Control arritmia	2026-05-16 18:17:05+00	2026-05-17 10:07:58+00
11	3	2	2026-05-17	10:07:37	10:35:03	finalizada	Análisis sangre — revisión resultado	2026-05-16 18:39:55+00	2026-05-17 10:39:50+00
12	4	2	2026-05-17	11:07:24	11:35:11	cancelada	Revisión tensión	2026-05-16 18:27:49+00	2026-05-17 08:52:42+00
13	7	4	2026-05-17	12:06:46	12:34:02	finalizada	Ecocardiograma seguimiento	2026-05-16 18:31:54+00	2026-05-17 12:38:41+00
14	5	2	2026-05-19	09:07:05	09:30:48	finalizada	Diabetes — revisión glucemia	2026-05-18 16:19:39+00	2026-05-19 09:38:44+00
15	7	2	2026-05-19	09:35:04	10:02:33	finalizada	Hipertensión — ajuste medicación	2026-05-18 16:45:27+00	2026-05-19 10:07:54+00
16	8	4	2026-05-19	10:07:13	10:31:19	finalizada	Dolor pecho — descarte cardíaco	2026-05-18 16:25:03+00	2026-05-19 10:39:08+00
17	1	2	2026-05-19	10:31:02	11:03:37	finalizada	Seguimiento tensión arterial	2026-05-18 16:24:19+00	2026-05-19 11:09:04+00
18	6	2	2026-05-19	11:36:32	12:00:39	finalizada	Gripe — consulta urgente	2026-05-19 09:24:39+00	2026-05-19 12:06:12+00
19	9	4	2026-05-19	12:01:54	12:35:37	cancelada	Revisión post-operatoria	2026-05-18 16:34:50+00	2026-05-19 08:31:41+00
20	3	4	2026-05-20	09:02:54	09:31:59	finalizada	Control marcapasos	2026-05-19 17:26:32+00	2026-05-20 09:38:21+00
21	4	2	2026-05-20	09:31:16	10:03:48	finalizada	Migraña — evaluación inicial	2026-05-19 17:37:28+00	2026-05-20 10:06:45+00
22	9	2	2026-05-20	10:05:35	10:33:15	finalizada	Revisión rodilla post-cirugía	2026-05-19 17:42:57+00	2026-05-20 10:37:37+00
23	10	4	2026-05-20	10:37:08	11:03:36	finalizada	Primera consulta — palpitaciones	2026-05-19 17:59:49+00	2026-05-20 11:07:52+00
24	2	2	2026-05-20	11:02:22	11:34:25	finalizada	Resultado analítica	2026-05-19 17:57:29+00	2026-05-20 11:37:16+00
25	8	2	2026-05-20	12:06:37	12:31:26	cancelada	Revisión general	2026-05-19 18:05:38+00	2026-05-20 08:57:43+00
26	1	2	2026-05-21	09:06:15	09:35:25	finalizada	Control tensión — 3ª visita	2026-05-20 18:40:36+00	2026-05-21 09:36:02+00
27	5	4	2026-05-21	09:33:43	10:04:16	finalizada	Revisión cardíaca anual	2026-05-20 19:03:55+00	2026-05-21 10:07:59+00
28	7	2	2026-05-21	10:06:40	10:32:09	finalizada	Colesterol — seguimiento	2026-05-20 18:43:49+00	2026-05-21 10:36:26+00
29	10	2	2026-05-21	10:32:04	11:01:57	finalizada	Ansiedad — derivación psicología	2026-05-20 18:41:41+00	2026-05-21 11:09:35+00
30	3	2	2026-05-21	11:04:22	11:31:33	finalizada	Control glucosa	2026-05-20 18:40:45+00	2026-05-21 11:37:39+00
31	9	4	2026-05-21	12:04:03	12:34:36	finalizada	Prueba esfuerzo cardíaco	2026-05-20 19:04:54+00	2026-05-21 12:38:11+00
32	4	2	2026-05-22	10:03:22	10:33:23	en_curso	Cefalea — nuevo episodio	2026-05-21 18:34:16+00	2026-05-22 10:06:56+00
33	6	4	2026-05-22	10:36:26	11:03:19	pendiente	Revisión Holter resultados	2026-05-21 18:19:14+00	2026-05-21 18:08:59+00
34	8	4	2026-05-22	11:06:25	11:30:27	pendiente	Consulta palpitaciones	2026-05-21 19:08:05+00	2026-05-21 18:12:59+00
35	10	2	2026-05-22	11:34:21	12:03:01	pendiente	Seguimiento ansiedad	2026-05-21 19:04:44+00	2026-05-21 18:16:05+00
36	5	2	2026-05-22	12:05:48	12:31:02	pendiente	Ajuste insulina	2026-05-21 19:14:36+00	2026-05-21 18:22:17+00
37	3	4	2026-05-23	09:01:46	09:34:15	pendiente	Revisión marcapasos — 1 mes	2026-05-22 09:04:33+00	2026-05-22 09:01:54+00
38	7	4	2026-05-23	10:07:11	10:35:25	pendiente	Eco doppler carotídeo	2026-05-22 10:02:01+00	2026-05-22 09:08:18+00
39	1	2	2026-05-23	11:07:56	11:33:23	pendiente	Revisión analítica — resultado	2026-05-22 09:17:06+00	2026-05-22 09:13:12+00
40	9	2	2026-05-24	09:35:10	10:01:26	pendiente	Control post-cirugía semana 3	2026-05-22 09:40:55+00	2026-05-22 09:17:30+00
41	2	4	2026-05-24	10:34:59	11:05:24	pendiente	Estudio sueño — resultado	2026-05-22 09:40:05+00	2026-05-22 09:21:30+00
\.


--
-- Data for Name: configuracion; Type: TABLE DATA; Schema: public; Owner: clinica_user
--

COPY public.configuracion (clave, valor) FROM stdin;
seed_inicial_v1	2026-05-22T17:24:52.097Z
\.


--
-- Data for Name: pacientes; Type: TABLE DATA; Schema: public; Owner: clinica_user
--

COPY public.pacientes (id, nombre, apellidos, dni, fecha_nacimiento, telefono, email, direccion, created_at, updated_at) FROM stdin;
1	Manuel	Rodríguez García	12345678A	1975-03-22	612345678	manuel.rodriguez@email.com	Calle Mayor 12, Madrid	2026-05-16 09:09:39+00	2026-05-16 09:00:22+00
2	Pilar	López Sánchez	23456789B	1982-07-11	623456789	pilar.lopez@email.com	Av. Constitución 5, Sevilla	2026-05-16 09:15:46+00	2026-05-16 09:05:08+00
3	Javier	Moreno Torres	34567890C	1990-01-30	634567890	javier.moreno@email.com	C/ Real 8, Barcelona	2026-05-16 09:16:16+00	2026-05-16 09:15:12+00
4	Carmen	Jiménez Vega	45678901D	1968-11-05	645678901	carmen.jimenez@email.com	Plaza España 3, Valencia	2026-05-16 09:45:33+00	2026-05-16 09:22:16+00
5	Antonio	Hernández Ruiz	56789012E	1955-09-18	656789012	antonio.hernandez@email.com	C/ Cervantes 21, Zaragoza	2026-05-17 10:29:49+00	2026-05-17 10:05:04+00
6	María Dolores	Castillo Fuentes	67890123F	2001-04-15	667890123	mdolores.castillo@email.com	Av. Libertad 14, Bilbao	2026-05-17 10:35:03+00	2026-05-17 10:18:39+00
7	Francisco	Gómez Pérez	78901234G	1963-08-22	678901234	francisco.gomez@email.com	C/ Ancha 7, Málaga	2026-05-18 09:24:26+00	2026-05-18 09:00:55+00
8	Isabel	Torres Navarro	89012345H	1978-12-03	689012345	isabel.torres@email.com	Ronda Misericordia 2, Murcia	2026-05-19 11:40:38+00	2026-05-19 11:30:09+00
9	Roberto	Díaz Morales	90123456I	1985-06-17	690123456	roberto.diaz@email.com	C/ Mayor 55, Alicante	2026-05-20 10:11:13+00	2026-05-20 09:45:49+00
10	Lucía	Ramírez Santos	01234567J	1995-11-28	601234567	lucia.ramirez@email.com	Paseo Colón 33, Valladolid	2026-05-21 10:22:42+00	2026-05-21 10:00:47+00
\.


--
-- Data for Name: usuarios; Type: TABLE DATA; Schema: public; Owner: clinica_user
--

COPY public.usuarios (id, nombre, apellidos, email, contrasena, rol, especialidad, created_at, updated_at) FROM stdin;
1	Admin	Principal	admin@clinica.com	$2a$10$AeGvoIZevuq/X4WG6QF1LONI6irPK4j1hogX9fItFSZ8uFgtXsslm	admin	\N	2026-05-16 08:43:57+00	2026-05-16 08:30:04+00
2	Carlos	Martínez López	carlos.martinez@clinica.com	$2a$10$fOHsez.0uNGnPFy75E9.eua3sOkkOXKQkmJLtF4E.Jklen.sEPylK	medico	Medicina General	2026-05-16 08:39:09+00	2026-05-16 08:35:43+00
3	Laura	Fernández Díaz	laura.fernandez@clinica.com	$2a$10$fOHsez.0uNGnPFy75E9.eua3sOkkOXKQkmJLtF4E.Jklen.sEPylK	recepcionista	\N	2026-05-16 08:46:44+00	2026-05-16 08:37:20+00
4	Ana	García Ruiz	ana.garcia@clinica.com	$2a$10$fOHsez.0uNGnPFy75E9.eua3sOkkOXKQkmJLtF4E.Jklen.sEPylK	medico	Cardiología	2026-05-16 08:40:29+00	2026-05-16 08:40:36+00
\.


--
-- Name: citas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: clinica_user
--

SELECT pg_catalog.setval('public.citas_id_seq', 41, true);


--
-- Name: pacientes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: clinica_user
--

SELECT pg_catalog.setval('public.pacientes_id_seq', 10, true);


--
-- Name: usuarios_id_seq; Type: SEQUENCE SET; Schema: public; Owner: clinica_user
--

SELECT pg_catalog.setval('public.usuarios_id_seq', 4, true);


--
-- Name: citas citas_pkey; Type: CONSTRAINT; Schema: public; Owner: clinica_user
--

ALTER TABLE ONLY public.citas
    ADD CONSTRAINT citas_pkey PRIMARY KEY (id);


--
-- Name: configuracion configuracion_pkey; Type: CONSTRAINT; Schema: public; Owner: clinica_user
--

ALTER TABLE ONLY public.configuracion
    ADD CONSTRAINT configuracion_pkey PRIMARY KEY (clave);


--
-- Name: pacientes pacientes_dni_key; Type: CONSTRAINT; Schema: public; Owner: clinica_user
--

ALTER TABLE ONLY public.pacientes
    ADD CONSTRAINT pacientes_dni_key UNIQUE (dni);


--
-- Name: pacientes pacientes_dni_key1; Type: CONSTRAINT; Schema: public; Owner: clinica_user
--

ALTER TABLE ONLY public.pacientes
    ADD CONSTRAINT pacientes_dni_key1 UNIQUE (dni);


--
-- Name: pacientes pacientes_pkey; Type: CONSTRAINT; Schema: public; Owner: clinica_user
--

ALTER TABLE ONLY public.pacientes
    ADD CONSTRAINT pacientes_pkey PRIMARY KEY (id);


--
-- Name: usuarios usuarios_email_key; Type: CONSTRAINT; Schema: public; Owner: clinica_user
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_email_key UNIQUE (email);


--
-- Name: usuarios usuarios_email_key1; Type: CONSTRAINT; Schema: public; Owner: clinica_user
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_email_key1 UNIQUE (email);


--
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: clinica_user
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id);


--
-- Name: citas citas_medico_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: clinica_user
--

ALTER TABLE ONLY public.citas
    ADD CONSTRAINT citas_medico_id_fkey FOREIGN KEY (medico_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE;


--
-- Name: citas citas_paciente_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: clinica_user
--

ALTER TABLE ONLY public.citas
    ADD CONSTRAINT citas_paciente_id_fkey FOREIGN KEY (paciente_id) REFERENCES public.pacientes(id) ON UPDATE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict PxpemLlGRSeHenWeycFCsOdKkxiey34itadfcxRXszhATb97N3wxDopTK3eIcYf

