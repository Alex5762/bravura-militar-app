"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { ErrorNotebookItem } from "@/types";
import { INITIAL_QUESTIONS } from "@/lib/questions";
import { ErrorNotebookList } from "@/components/exams/ErrorNotebookList";
import { Loader2 } from "lucide-react";

export default function CadernoErrosPage() {
  const supabase = createClient();
  const [items, setItems] = useState<ErrorNotebookItem[]>([]);
  const [userId, setUserId] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchErrorNotebook = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          setUserId(user.id);

          const { data: dbItems } = await supabase
            .from("error_notebook")
            .select("*, questions(*)")
            .eq("user_id", user.id)
            .order("last_wrong_at", { ascending: false });

          if (dbItems && dbItems.length > 0) {
            const mapped = dbItems.map((item: any) => ({
              ...item,
              question: {
                ...item.questions,
                options:
                  typeof item.questions?.options === "string"
                    ? JSON.parse(item.questions.options)
                    : item.questions?.options || [],
              },
            }));
            setItems(mapped);
            setLoading(false);
            return;
          }
        }

        // Dados de demonstração inicial se o aluno ainda não tiver errado nenhuma questão no banco
        const sampleItems: ErrorNotebookItem[] = [
          {
            id: "err-sample-1",
            user_id: user?.id || "demo-user",
            question_id: INITIAL_QUESTIONS[0].id,
            times_wrong: 2,
            last_wrong_at: new Date().toISOString(),
            resolved: false,
            question: INITIAL_QUESTIONS[0],
          },
          {
            id: "err-sample-2",
            user_id: user?.id || "demo-user",
            question_id: INITIAL_QUESTIONS[4].id,
            times_wrong: 1,
            last_wrong_at: new Date(Date.now() - 86400000).toISOString(),
            resolved: false,
            question: INITIAL_QUESTIONS[4],
          },
          {
            id: "err-sample-3",
            user_id: user?.id || "demo-user",
            question_id: INITIAL_QUESTIONS[2].id,
            times_wrong: 1,
            last_wrong_at: new Date(Date.now() - 172800000).toISOString(),
            resolved: true,
            resolved_at: new Date().toISOString(),
            question: INITIAL_QUESTIONS[2],
          },
        ];

        setItems(sampleItems);
      } catch (err) {
        console.error("Erro ao carregar caderno de erros:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchErrorNotebook();
  }, []);

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
        <span className="text-sm font-medium">Carregando seu Caderno de Erros Inteligente...</span>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-300">
      <ErrorNotebookList initialItems={items} userId={userId} />
    </div>
  );
}
