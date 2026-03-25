from django.db import models

class Project(models.Model):
    reference = models.CharField(max_length=20, unique=True, editable=False)
    titre = models.TextField()
    structure_porteuse = models.CharField(max_length=255)
    axe_strategique = models.CharField(max_length=255)
    cout_total = models.DecimalField(max_digits=15, decimal_places=2)
    budget_demande = models.DecimalField(max_digits=15, decimal_places=2)
    statut = models.CharField(max_length=50, default='NOUVEAU')
    date_creation = models.DateTimeField(auto_now_add=True)
    document = models.FileField(upload_to='projets_docs/', null=True, blank=True)

    def save(self, *args, **kwargs):
        if not self.reference:
            last_project = Project.objects.all().order_by('id').last()
            if not last_project:
                self.reference = 'AFSAR-0001'
            else:
                last_id = last_project.id
                self.reference = f'AFSAR-{str(last_id + 1).zfill(4)}'
        super(Project, self).save(*args, **kwargs)

    def __str__(self):
        return f"{self.reference} - {self.titre[:30]}"

class Evaluation(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='evaluations')
    critere_pertinence = models.IntegerField(default=0)
    critere_viabilite = models.IntegerField(default=0)
    critere_impact = models.IntegerField(default=0)
    score_final = models.IntegerField(default=0)
    commentaire = models.TextField(blank=True)
    date_evaluation = models.DateTimeField(auto_now_add=True)