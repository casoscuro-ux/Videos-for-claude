/* =====================================================================
   DATOS DEL RESPONSABLE: CÁMBIALOS ANTES DE PUBLICAR
   (aparecen en los Términos y en la Política de privacidad)
   ===================================================================== */
const LEGAL_CONFIG = {
  developer: 'Santiago Ortiz (Hynmblr)',
  email: 'cuentarandomjeje90@gmail.com',
  country: 'Colombia',
  updated: { es: '3 de diciembre de 2026', en: 'December 3, 2026' }
};
/* Sube este número cuando cambies los textos: la app pedirá aceptarlos de nuevo. */
const TERMS_VERSION = 1;

const LEGAL = {
  es: {
    terms: { title: 'Términos y condiciones', body: c => `
<p class="lg-up">Última actualización: ${c.updated.es}</p>
<p>Estos Términos regulan el uso de la aplicación <b>Almanth</b> (la "App"), ofrecida por ${c.developer} ("nosotros"). Al instalar o usar la App aceptas estos Términos. Si no estás de acuerdo, no la uses.</p>

<h3>1. Requisitos</h3>
<p>Debes tener al menos 13 años, o la edad mínima que exija tu país para aceptar estos Términos y el tratamiento de datos (por ejemplo, 16 años en algunos países de la Unión Europea). Si eres menor de edad, necesitas el permiso de tu madre, padre o tutor.</p>

<h3>2. Licencia de uso</h3>
<p>Te damos una licencia personal, limitada, no exclusiva, intransferible y revocable para usar la App en tus dispositivos con fines personales. No puedes copiar, vender, descompilar ni modificar la App, salvo que la ley lo permita expresamente.</p>

<h3>3. Tu contenido y tus archivos</h3>
<ul>
<li>Las tareas, ideas, notas, archivos y foto de perfil que crees o administres son tuyos. Se guardan en tu dispositivo, no en nuestros servidores.</li>
<li>La App puede crear, editar, mover, copiar y eliminar archivos de tu almacenamiento <b>solo cuando tú se lo indicas</b>. Eres responsable de las acciones que realices y de revisar lo que borras o modificas.</li>
<li>Los elementos eliminados en la sección Archivos pasan a una papelera durante 30 días. Después de ese plazo, o si vacías la papelera, se borran de forma permanente.</li>
<li><b>Haz copias de seguridad.</b> No garantizamos que la App esté libre de errores. No somos responsables de la pérdida, corrupción o borrado de datos, incluidos los que se produzcan al desinstalar la App o al cambiar de teléfono.</li>
<li>No uses la App para guardar o distribuir contenido ilegal o que infrinja derechos de terceros.</li>
</ul>

<h3>4. Recordatorios y temporizador</h3>
<p>Los recordatorios, notificaciones y el temporizador dependen del sistema Android, del ahorro de batería y de los permisos que concedas, así que pueden retrasarse o no aparecer. <b>No uses la App para asuntos críticos</b> (médicos, de seguridad, legales o financieros) en los que un aviso fallido pueda causar daños.</p>

<h3>5. Publicidad</h3>
<p>La App es gratuita y muestra anuncios de Google AdMob. Los anunciantes son terceros independientes y no somos responsables de sus productos, servicios ni contenidos. Lee la Política de privacidad para saber cómo funcionan los anuncios y cómo gestionar tu consentimiento.</p>

<h3>6. Servicios de terceros</h3>
<p>La App usa servicios de terceros como Google Play y Google AdMob, sujetos a sus propios términos y políticas.</p>

<h3>7. Propiedad intelectual</h3>
<p>La App, su nombre, logotipo, diseño y código son propiedad de ${c.developer} o de sus licenciantes. Estos Términos no te transfieren ningún derecho sobre ellos.</p>

<h3>8. Sin garantías</h3>
<p>La App se ofrece <b>"tal cual" y "según disponibilidad"</b>, sin garantías de ningún tipo, expresas o implícitas, incluidas las de comerciabilidad, idoneidad para un fin concreto y no infracción, en la máxima medida permitida por la ley.</p>

<h3>9. Limitación de responsabilidad</h3>
<p>En la máxima medida permitida por la ley, no seremos responsables de daños indirectos, incidentales, especiales, consecuentes o punitivos, ni de la pérdida de datos, beneficios, tiempo o información derivados del uso o de la imposibilidad de usar la App. Nuestra responsabilidad total no superará la cantidad que hayas pagado por la App en los últimos 12 meses (cero, si es gratuita) o 50 USD, lo que sea mayor. Nada de esto limita los derechos que te otorguen las leyes de protección al consumidor que no puedan excluirse.</p>

<h3>10. Indemnización</h3>
<p>Aceptas mantenernos indemnes frente a reclamaciones de terceros derivadas de tu uso indebido de la App o del incumplimiento de estos Términos.</p>

<h3>11. Cambios y terminación</h3>
<p>Podemos actualizar la App o estos Términos. Si los cambios son importantes, te pediremos que los aceptes de nuevo dentro de la App. Puedes dejar de usar la App en cualquier momento desinstalándola.</p>

<h3>12. Ley aplicable</h3>
<p>Estos Términos se rigen por las leyes de ${c.country}, sin perjuicio de las normas imperativas de protección al consumidor de tu país de residencia.</p>

<h3>13. Contacto</h3>
<p>${c.email}</p>` },

    privacy: { title: 'Política de privacidad', body: c => `
<p class="lg-up">Última actualización: ${c.updated.es}</p>
<p>Esta política explica qué datos trata <b>Almanth</b> (la "App"), de ${c.developer}, y por qué. En resumen: <b>tu contenido se queda en tu teléfono</b>. No tenemos servidores ni cuentas de usuario. Los únicos datos que salen del dispositivo son los que usa el servicio de anuncios de Google.</p>

<h3>1. Datos que guardas en la App (solo en tu dispositivo)</h3>
<ul>
<li>Nombre y foto de perfil, preferencias (idioma, tema, horarios).</li>
<li>Tareas, ideas, registros del temporizador y notas.</li>
<li>Archivos de tu almacenamiento que decidas ver o editar.</li>
</ul>
<p>Estos datos <b>no se envían a nosotros ni a terceros</b>. Si tienes activada la copia de seguridad de Android, el sistema puede incluirlos en tu copia de Google (cifrada y gestionada por Google).</p>

<h3>2. Permisos que solicita la App</h3>
<ul>
<li><b>Acceso a todos los archivos / almacenamiento:</b> para que puedas explorar, crear, editar, mover y eliminar tus archivos desde la sección Archivos. Todo ocurre en tu dispositivo.</li>
<li><b>Notificaciones, alarmas exactas e inicio del sistema:</b> para mostrar recordatorios de tareas y el aviso del temporizador, y para reprogramarlos al reiniciar el teléfono.</li>
<li><b>Vibración:</b> para dar respuesta táctil.</li>
<li><b>Internet y estado de la red:</b> solo para cargar anuncios.</li>
</ul>

<h3>3. Publicidad (Google AdMob)</h3>
<p>La App muestra anuncios de Google AdMob, un servicio de Google LLC. El SDK de anuncios puede recopilar y tratar: identificador de publicidad del dispositivo, dirección IP (y la ubicación aproximada que se deduce de ella), información del dispositivo y del sistema, interacciones con los anuncios y datos de diagnóstico y rendimiento. Google usa estos datos para mostrar, medir y personalizar anuncios y para prevenir el fraude. Puedes ver cómo los usa en <a href="https://policies.google.com/technologies/partner-sites">policies.google.com/technologies/partner-sites</a>.</p>
<ul>
<li><b>Consentimiento:</b> en el Espacio Económico Europeo, el Reino Unido, Suiza y otras regiones que lo exigen, te pedimos tu consentimiento mediante la plataforma de mensajes de Google antes de mostrar anuncios personalizados. Puedes cambiar tu elección en cualquier momento en Ajustes &gt; Privacidad de anuncios.</li>
<li><b>Estados Unidos:</b> si las leyes de tu estado te dan derecho a excluirte de la "venta" o "compartición" de datos personales para publicidad, puedes hacerlo desde el mismo apartado.</li>
<li>También puedes restablecer o eliminar tu identificador de publicidad en los ajustes de Android (Privacidad &gt; Anuncios).</li>
</ul>

<h3>4. Base legal (RGPD)</h3>
<p>Tu contenido lo trata tu propio dispositivo para prestarte el servicio que pides. Los anuncios personalizados se basan en tu consentimiento. Los anuncios no personalizados y la prevención del fraude se basan en el interés legítimo de mantener la App gratuita y segura.</p>

<h3>5. Conservación y eliminación</h3>
<p>Tus datos permanecen en el dispositivo hasta que los borras. Puedes eliminarlo todo en Ajustes &gt; Borrar todos mis datos o desinstalando la App. Los archivos de tu almacenamiento no se borran al desinstalar. Los datos de publicidad los conserva Google según su propia política.</p>

<h3>6. Menores</h3>
<p>La App no está dirigida a menores de 13 años y no recopilamos a sabiendas datos de menores. Si crees que un menor nos ha proporcionado datos, escríbenos.</p>

<h3>7. Seguridad</h3>
<p>La App no transmite tu contenido por internet. Las conexiones de los anuncios usan cifrado (HTTPS). Te recomendamos proteger tu teléfono con bloqueo de pantalla. Ningún sistema es 100 % seguro.</p>

<h3>8. Tus derechos</h3>
<p>Según tu país (por ejemplo, el RGPD en Europa o la CCPA/CPRA en California), puedes tener derecho a acceder, rectificar, eliminar, limitar u oponerte al tratamiento de tus datos, a la portabilidad y a reclamar ante una autoridad de control. Como tu contenido está solo en tu dispositivo, puedes ejercer la mayoría de estos derechos directamente desde la App. Para los datos de publicidad, consulta a Google o escríbenos.</p>
<p><b>Colombia:</b> conforme a la Ley 1581 de 2012 y sus decretos reglamentarios (hábeas data), tienes derecho a conocer, actualizar, rectificar y suprimir tus datos, a revocar la autorización y a presentar quejas ante la Superintendencia de Industria y Comercio (SIC). Puedes ejercerlos escribiendo a ${c.email}.</p>

<h3>9. Cambios</h3>
<p>Si cambiamos esta política, actualizaremos la fecha y, si el cambio es importante, te lo avisaremos en la App.</p>

<h3>10. Contacto</h3>
<p>${c.developer} · ${c.email}</p>` }
  },

  en: {
    terms: { title: 'Terms and Conditions', body: c => `
<p class="lg-up">Last updated: ${c.updated.en}</p>
<p>These Terms govern your use of the <b>Almanth</b> application (the "App") provided by ${c.developer} ("we", "us"). By installing or using the App you agree to these Terms. If you do not agree, do not use the App.</p>

<h3>1. Eligibility</h3>
<p>You must be at least 13 years old, or the minimum age required in your country to accept these Terms and the processing of your data (for example, 16 in some EU countries). If you are a minor, you need permission from a parent or guardian.</p>

<h3>2. License</h3>
<p>We grant you a personal, limited, non-exclusive, non-transferable and revocable license to use the App on your devices for personal purposes. You may not copy, sell, decompile or modify the App except where the law expressly allows it.</p>

<h3>3. Your content and files</h3>
<ul>
<li>The tasks, ideas, notes, files and profile photo you create or manage belong to you. They are stored on your device, not on our servers.</li>
<li>The App can create, edit, move, copy and delete files on your storage <b>only when you tell it to</b>. You are responsible for your actions and for reviewing what you delete or change.</li>
<li>Items deleted in the Files section go to a trash for 30 days. After that period, or if you empty the trash, they are permanently deleted.</li>
<li><b>Keep backups.</b> We do not guarantee the App is error-free. We are not responsible for the loss, corruption or deletion of data, including data lost when you uninstall the App or change phones.</li>
<li>Do not use the App to store or distribute illegal content or content that infringes the rights of others.</li>
</ul>

<h3>4. Reminders and timer</h3>
<p>Reminders, notifications and the timer depend on the Android system, battery optimization and the permissions you grant, so they may be delayed or not appear. <b>Do not rely on the App for critical matters</b> (medical, safety, legal or financial) where a missed alert could cause harm.</p>

<h3>5. Advertising</h3>
<p>The App is free and shows ads from Google AdMob. Advertisers are independent third parties and we are not responsible for their products, services or content. See the Privacy Policy to learn how ads work and how to manage your consent.</p>

<h3>6. Third-party services</h3>
<p>The App uses third-party services such as Google Play and Google AdMob, which are subject to their own terms and policies.</p>

<h3>7. Intellectual property</h3>
<p>The App, its name, logo, design and code belong to ${c.developer} or its licensors. These Terms do not transfer any rights in them to you.</p>

<h3>8. No warranty</h3>
<p>The App is provided <b>"as is" and "as available"</b>, without warranties of any kind, express or implied, including merchantability, fitness for a particular purpose and non-infringement, to the maximum extent permitted by law.</p>

<h3>9. Limitation of liability</h3>
<p>To the maximum extent permitted by law, we will not be liable for any indirect, incidental, special, consequential or punitive damages, or for any loss of data, profits, time or information arising from the use of, or inability to use, the App. Our total liability will not exceed the greater of the amount you paid for the App in the last 12 months (zero if free) or USD 50. Nothing here limits rights you have under consumer protection laws that cannot be excluded.</p>

<h3>10. Indemnity</h3>
<p>You agree to hold us harmless from third-party claims arising from your misuse of the App or your breach of these Terms.</p>

<h3>11. Changes and termination</h3>
<p>We may update the App or these Terms. If the changes are significant, we will ask you to accept them again in the App. You can stop using the App at any time by uninstalling it.</p>

<h3>12. Governing law</h3>
<p>These Terms are governed by the laws of ${c.country}, without prejudice to the mandatory consumer protection rules of your country of residence.</p>

<h3>13. Contact</h3>
<p>${c.email}</p>` },

    privacy: { title: 'Privacy Policy', body: c => `
<p class="lg-up">Last updated: ${c.updated.en}</p>
<p>This policy explains what data <b>Almanth</b> (the "App"), by ${c.developer}, processes and why. In short: <b>your content stays on your phone</b>. We have no servers and no user accounts. The only data that leaves the device is the data used by Google's advertising service.</p>

<h3>1. Data you keep in the App (on your device only)</h3>
<ul>
<li>Name, profile photo and preferences (language, theme, schedules).</li>
<li>Tasks, ideas, timer logs and notes.</li>
<li>Files on your storage that you choose to view or edit.</li>
</ul>
<p>This data is <b>not sent to us or to third parties</b>. If Android backup is enabled, the system may include it in your Google backup (encrypted and managed by Google).</p>

<h3>2. Permissions</h3>
<ul>
<li><b>All files access / storage:</b> so you can browse, create, edit, move and delete your files in the Files section. Everything happens on your device.</li>
<li><b>Notifications, exact alarms and boot:</b> to show task reminders and the timer alert, and to reschedule them after a restart.</li>
<li><b>Vibration:</b> for haptic feedback.</li>
<li><b>Internet and network state:</b> only to load ads.</li>
</ul>

<h3>3. Advertising (Google AdMob)</h3>
<p>The App shows ads from Google AdMob, a Google LLC service. The ads SDK may collect and process: the device advertising ID, IP address (and the approximate location derived from it), device and system information, ad interactions, and diagnostics and performance data. Google uses this data to serve, measure and personalize ads and to prevent fraud. Learn more at <a href="https://policies.google.com/technologies/partner-sites">policies.google.com/technologies/partner-sites</a>.</p>
<ul>
<li><b>Consent:</b> in the European Economic Area, the United Kingdom, Switzerland and other regions where it is required, we ask for your consent through Google's messaging platform before showing personalized ads. You can change your choice at any time in Settings &gt; Ad privacy.</li>
<li><b>United States:</b> if your state's laws give you the right to opt out of the "sale" or "sharing" of personal data for advertising, you can do so from the same section.</li>
<li>You can also reset or delete your advertising ID in Android settings (Privacy &gt; Ads).</li>
</ul>

<h3>4. Legal basis (GDPR)</h3>
<p>Your content is processed by your own device to provide the service you request. Personalized ads are based on your consent. Non-personalized ads and fraud prevention are based on our legitimate interest in keeping the App free and secure.</p>

<h3>5. Retention and deletion</h3>
<p>Your data stays on the device until you delete it. You can delete everything in Settings &gt; Delete all my data or by uninstalling the App. Files on your storage are not deleted when you uninstall. Advertising data is retained by Google under its own policy.</p>

<h3>6. Children</h3>
<p>The App is not directed to children under 13 and we do not knowingly collect children's data. If you believe a child has provided us data, contact us.</p>

<h3>7. Security</h3>
<p>The App does not transmit your content over the internet. Ad connections are encrypted (HTTPS). We recommend protecting your phone with a screen lock. No system is 100% secure.</p>

<h3>8. Your rights</h3>
<p>Depending on where you live (for example, the GDPR in Europe or the CCPA/CPRA in California), you may have the right to access, correct, delete, restrict or object to the processing of your data, to data portability, and to lodge a complaint with a supervisory authority. Because your content is only on your device, you can exercise most of these rights directly in the App. For advertising data, contact Google or us.</p>
<p><b>Colombia:</b> under Law 1581 of 2012 and its regulations (habeas data), you have the right to know, update, correct and delete your data, to revoke authorization, and to file complaints with the Superintendence of Industry and Commerce (SIC). You can exercise them by writing to ${c.email}.</p>

<h3>9. Changes</h3>
<p>If we change this policy we will update the date and, for significant changes, notify you in the App.</p>

<h3>10. Contact</h3>
<p>${c.developer} · ${c.email}</p>` }
  }
};
if (typeof module !== 'undefined') module.exports = { LEGAL, LEGAL_CONFIG, TERMS_VERSION };
