-- Permitir que únicamente el Director registre y corrija la matrícula inicial.
DROP POLICY IF EXISTS matricula_inicial_insert_centro_director ON public.matricula_inicial;
CREATE POLICY matricula_inicial_insert_director
ON public.matricula_inicial FOR INSERT TO authenticated
WITH CHECK (public.es_director() AND registrado_por = auth.uid());

DROP POLICY IF EXISTS matricula_inicial_update_director ON public.matricula_inicial;
CREATE POLICY matricula_inicial_update_director
ON public.matricula_inicial FOR UPDATE TO authenticated
USING (public.es_director()) WITH CHECK (public.es_director());

CREATE OR REPLACE FUNCTION public.bloquear_cambios_matricula_inicial()
RETURNS trigger LANGUAGE plpgsql AS $function$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'La matrícula inicial no se puede eliminar; solicite una corrección al Director.';
  END IF;
  IF NOT public.es_director() THEN
    RAISE EXCEPTION 'Solo el Director puede corregir la matrícula inicial.';
  END IF;
  RETURN NEW;
END;
$function$;