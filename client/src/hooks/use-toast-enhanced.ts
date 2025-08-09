import { useToast } from "@/hooks/use-toast";

export const useEnhancedToast = () => {
  const { toast } = useToast();

  const showSuccess = (message: string, description?: string) => {
    toast({
      title: "Success",
      description: message,
      variant: "default",
    });
  };

  const showError = (message: string, description?: string) => {
    toast({
      title: "Error",
      description: message,
      variant: "destructive",
    });
  };

  const showInfo = (message: string, description?: string) => {
    toast({
      title: "Info",
      description: message,
      variant: "default",
    });
  };

  const showInvestmentSuccess = (projectName: string, amount: number) => {
    toast({
      title: "Investment Successful",
      description: `Successfully invested $${amount.toLocaleString()} in ${projectName}`,
      variant: "default",
    });
  };

  return {
    showSuccess,
    showError,
    showInfo,
    showInvestmentSuccess,
    toast
  };
};